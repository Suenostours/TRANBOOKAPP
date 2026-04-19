import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { makeRequest, type DirectionsResult, type DistanceMatrixResult } from "./_core/map";
import { storagePut } from "./storage";
import { notifyOwner } from "./_core/notification";
import * as db from "./db";
import { SignJWT } from "jose";
import * as crypto from "crypto";

const JWT_SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET || "transbook2026secret"
);

// Simple bcrypt-compatible hash using built-in crypto (no bcrypt dependency needed)
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHmac("sha256", salt).update(password).digest("hex");
  return `${salt}:${hash}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const computed = crypto.createHmac("sha256", salt).update(password).digest("hex");
  return computed === hash;
}

// ─── Pricing Engine ──────────────────────────────────────────────────────────
export function calculatePrice(distanceKm: number, pricePerKm: number, fixedPrice: number | null, commissionRate: number) {
  const kmPrice = distanceKm * pricePerKm;
  const basePrice = fixedPrice && fixedPrice < kmPrice ? fixedPrice : kmPrice;
  const commission = basePrice * (commissionRate / 100);
  const totalPrice = basePrice + commission;
  const companyEarning = basePrice;
  return {
    basePrice: Math.round(basePrice * 100) / 100,
    commission: Math.round(commission * 100) / 100,
    totalPrice: Math.round(totalPrice * 100) / 100,
    companyEarning: Math.round(companyEarning * 100) / 100,
  };
}

// ─── Search Router ───────────────────────────────────────────────────────────
const searchRouter = router({
  getDirections: publicProcedure
    .input(z.object({ origin: z.string(), destination: z.string() }))
    .query(async ({ input }) => {
      const result = await makeRequest<DirectionsResult>("/maps/api/directions/json", {
        origin: input.origin,
        destination: input.destination,
        mode: "driving",
      });
      if (result.status !== "OK" || !result.routes[0]) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Itinéraire non trouvé" });
      }
      const leg = result.routes[0].legs[0];
      return {
        distance: leg.distance,
        duration: leg.duration,
        startAddress: leg.start_address,
        endAddress: leg.end_address,
        polyline: result.routes[0].overview_polyline.points,
        startLocation: leg.start_location,
        endLocation: leg.end_location,
      };
    }),

  searchVehicles: publicProcedure
    .input(z.object({
      from: z.string(),
      to: z.string(),
      date: z.string(),
      passengers: z.number().optional().default(1),
      vehicleType: z.string().optional(),
    }))
    .query(async ({ input }) => {
      // Get distance from Google Maps
      let distanceKm = 0;
      let duration = "";
      let polyline = "";
      let startLocation = { lat: 0, lng: 0 };
      let endLocation = { lat: 0, lng: 0 };
      try {
        const directions = await makeRequest<DirectionsResult>("/maps/api/directions/json", {
          origin: input.from,
          destination: input.to,
          mode: "driving",
        });
        if (directions.status === "OK" && directions.routes[0]) {
          const leg = directions.routes[0].legs[0];
          distanceKm = leg.distance.value / 1000;
          duration = leg.duration.text;
          polyline = directions.routes[0].overview_polyline.points;
          startLocation = leg.start_location;
          endLocation = leg.end_location;
        }
      } catch (e) {
        console.warn("Google Maps directions failed, using fallback", e);
        distanceKm = 200; // fallback
        duration = "3h (estimé)";
      }

      // Search available vehicles
      const available = await db.searchAvailableVehicles(input.from, input.to, input.date, input.vehicleType);

      // Calculate prices
      const results = available
        .filter(item => item.vehicle.capacity >= input.passengers)
        .map(item => {
          const pricePerKm = parseFloat(item.vehicle.pricePerKm as string || "5");
          const fixedPrice = item.route.fixedPrice ? parseFloat(item.route.fixedPrice as string) : null;
          const commissionRate = parseFloat(item.company.commissionRate as string || "12.5");
          const pricing = calculatePrice(distanceKm, pricePerKm, fixedPrice, commissionRate);

          return {
            routeId: item.route.id,
            vehicleId: item.vehicle.id,
            companyId: item.company.id,
            companyName: item.company.name,
            companyRating: item.company.rating,
            companyCity: item.company.city,
            vehicleName: item.vehicle.name,
            vehicleType: item.vehicle.type,
            vehicleCapacity: item.vehicle.capacity,
            vehicleImage: item.vehicle.imageUrl,
            plateNumber: item.vehicle.plateNumber,
            fromCity: item.route.fromCity,
            toCity: item.route.toCity,
            distance: distanceKm,
            duration,
            ...pricing,
          };
        })
        .sort((a, b) => a.totalPrice - b.totalPrice);

      return {
        results,
        distance: distanceKm,
        duration,
        polyline,
        startLocation,
        endLocation,
        from: input.from,
        to: input.to,
        date: input.date,
      };
    }),

  autocomplete: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      if (!input.query || input.query.length < 2) return { predictions: [] };
      try {
        const result = await makeRequest<{ predictions: Array<{ description: string; place_id: string }> }>(
          "/maps/api/place/autocomplete/json",
          { input: input.query, components: "country:ma", language: "fr" }
        );
        return result;
      } catch {
        return { predictions: [] };
      }
    }),
});

// ─── Booking Router ──────────────────────────────────────────────────────────
const bookingRouter = router({
  create: protectedProcedure
    .input(z.object({
      companyId: z.number(),
      vehicleId: z.number(),
      routeId: z.number().optional(),
      pickup: z.string(),
      dropoff: z.string(),
      pickupLat: z.number().optional(),
      pickupLng: z.number().optional(),
      dropoffLat: z.number().optional(),
      dropoffLng: z.number().optional(),
      date: z.string(),
      time: z.string().optional(),
      passengers: z.number().optional(),
      passengerName: z.string(),
      passengerPhone: z.string(),
      passengerEmail: z.string().optional(),
      pickupSignName: z.string().optional(),
      notes: z.string().optional(),
      vehicleType: z.string().optional(),
      distance: z.number().optional(),
      duration: z.string().optional(),
      basePrice: z.number(),
      commission: z.number(),
      totalPrice: z.number(),
      companyEarning: z.number(),
      bookingType: z.enum(["private", "shared"]).optional(),
      flightNumber: z.string().optional(),
      specialRequests: z.string().optional(),
      extras: z.string().optional(), // JSON string
      extrasPrice: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check vehicle availability
      const available = await db.isVehicleAvailable(input.vehicleId, input.date);
      if (!available) {
        throw new TRPCError({ code: "CONFLICT", message: "Ce véhicule n'est plus disponible pour cette date" });
      }

      const bookingId = await db.createBooking({
        customerId: ctx.user.id,
        companyId: input.companyId,
        vehicleId: input.vehicleId,
        routeId: input.routeId,
        pickup: input.pickup,
        dropoff: input.dropoff,
        pickupLat: input.pickupLat?.toString(),
        pickupLng: input.pickupLng?.toString(),
        dropoffLat: input.dropoffLat?.toString(),
        dropoffLng: input.dropoffLng?.toString(),
        date: input.date,
        time: input.time,
        passengers: input.passengers || 1,
        passengerName: input.passengerName,
        passengerPhone: input.passengerPhone,
        passengerEmail: input.passengerEmail,
        pickupSignName: input.pickupSignName,
        notes: input.notes,
        vehicleType: input.vehicleType as any,
        distance: input.distance?.toString(),
        duration: input.duration,
        basePrice: input.basePrice.toString(),
        commission: input.commission.toString(),
        totalPrice: input.totalPrice.toString(),
        companyEarning: input.companyEarning.toString(),
        extras: input.extras || null,
        extrasPrice: input.extrasPrice?.toString() || "0",
        status: "pending",
        bookingType: input.bookingType || "private",
        flightNumber: input.flightNumber,
        specialRequests: input.specialRequests,
      });

      // Generate readable booking reference TB-2026-00001
      if (bookingId) {
        const bookingRef = `TB-${new Date().getFullYear()}-${String(bookingId).padStart(5, '0')}`;
        await db.updateBooking(bookingId, { bookingRef } as any);
      }

      // Mark vehicle as busy (only for private bookings; shared bookings don't block the vehicle)
      if (input.bookingType !== "shared") {
        await db.setVehicleAvailability(input.vehicleId, input.date, "busy", bookingId!);
      }

      // Notify
      await db.createNotification({
        userId: ctx.user.id,
        type: "booking_created",
        title: "Réservation créée",
        message: `Votre réservation #${bookingId} de ${input.pickup} à ${input.dropoff} a été créée.`,
        relatedBookingId: bookingId!,
      });

      return { bookingId, status: "pending" };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const booking = await db.getBookingById(input.id);
      if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Réservation non trouvée" });

      const company = booking.companyId ? await db.getCompanyById(booking.companyId) : null;
      const vehicle = booking.vehicleId ? await db.getVehicleById(booking.vehicleId) : null;
      const driver = booking.driverId ? await db.getDriverById(booking.driverId) : null;
      const payment = await db.getPaymentByBooking(booking.id);
      const expensesList = await db.getExpensesByBooking(booking.id);

      return { ...booking, company, vehicle, driver, payment, expenses: expensesList };
    }),

  myBookings: protectedProcedure.query(async ({ ctx }) => {
    return db.getBookingsByCustomer(ctx.user.id);
  }),

  companyBookings: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return db.getBookingsByCompany(input.companyId);
    }),

  driverBookings: protectedProcedure
    .input(z.object({ driverId: z.number() }))
    .query(async ({ input }) => {
      return db.getBookingsByDriver(input.driverId);
    }),

  updateStatus: protectedProcedure
    .input(z.object({ id: z.number(), status: z.string(), cancelReason: z.string().optional() }))
    .mutation(async ({ input }) => {
      await db.updateBooking(input.id, { status: input.status as any, cancelReason: input.cancelReason });
      return { success: true };
    }),

  all: adminProcedure.query(async () => {
    return db.getAllBookings();
  }),
});

// ─── Payment Router ──────────────────────────────────────────────────────────
const paymentRouter = router({
  create: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      amount: z.number(),
      commission: z.number(),
      companyAmount: z.number(),
      method: z.enum(["card", "cash", "transfer", "deposit"]).optional(),
      paymentType: z.enum(["full", "deposit"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Réservation non trouvée" });

      const txRef = `TX-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      const paymentId = await db.createPayment({
        bookingId: input.bookingId,
        customerId: ctx.user.id,
        companyId: booking.companyId,
        amount: input.amount.toString(),
        commission: input.commission.toString(),
        companyAmount: input.companyAmount.toString(),
        method: input.method || "card",
        paymentType: input.paymentType || "full",
        status: "paid",
        transactionRef: txRef,
      });

      // Update booking status to confirmed
      await db.updateBooking(input.bookingId, { status: "confirmed" });

      // Update company wallet
      if (booking.companyId) {
        const company = await db.getCompanyById(booking.companyId);
        if (company) {
          const newPending = parseFloat(company.walletPending as string || "0") + input.companyAmount;
          await db.updateCompanyWallet(booking.companyId, "walletPending", newPending.toString());
        }
      }

      // Notification
      await db.createNotification({
        userId: ctx.user.id,
        type: "payment_received",
        title: "Paiement confirmé",
        message: `Votre paiement de ${input.amount} MAD pour la réservation #${input.bookingId} a été confirmé.`,
        relatedBookingId: input.bookingId,
      });

      return { paymentId, transactionRef: txRef, status: "paid" };
    }),

  getByBooking: protectedProcedure
    .input(z.object({ bookingId: z.number() }))
    .query(async ({ input }) => {
      return db.getPaymentByBooking(input.bookingId);
    }),

  all: adminProcedure.query(async () => {
    return db.getAllPayments();
  }),

  refund: adminProcedure
    .input(z.object({ bookingId: z.number() }))
    .mutation(async ({ input }) => {
      const payment = await db.getPaymentByBooking(input.bookingId);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND", message: "Paiement non trouvé" });
      await db.updatePayment(payment.id, { status: "refunded" });
      await db.updateBooking(input.bookingId, { status: "refunded" });
      return { success: true };
    }),
});

// ─── Company Router ──────────────────────────────────────────────────────────
const companyRouter = router({
  register: protectedProcedure
    .input(z.object({
      name: z.string(),
      city: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const existing = await db.getCompanyByUserId(ctx.user.id);
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "Vous avez déjà une entreprise enregistrée" });

      const companyId = await db.createCompany({
        userId: ctx.user.id,
        name: input.name,
        city: input.city,
        phone: input.phone,
        email: input.email,
        description: input.description,
        status: "pending",
      });

      // Update user role
      await db.updateUserRole(ctx.user.id, "company");

      return { companyId };
    }),

  my: protectedProcedure.query(async ({ ctx }) => {
    return db.getCompanyByUserId(ctx.user.id);
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getCompanyById(input.id);
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      city: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateCompany(id, data);
      return { success: true };
    }),

  uploadDoc: protectedProcedure
    .input(z.object({ companyId: z.number(), docType: z.enum(["license", "insurance", "logo"]), fileBase64: z.string(), fileName: z.string(), contentType: z.string() }))
    .mutation(async ({ input }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");
      const key = `companies/${input.companyId}/${input.docType}/${input.fileName}`;
      const { url } = await storagePut(key, buffer, input.contentType);
      const updateData: any = {};
      if (input.docType === "license") updateData.licenseDocUrl = url;
      else if (input.docType === "insurance") updateData.insuranceDocUrl = url;
      else if (input.docType === "logo") updateData.logoUrl = url;
      await db.updateCompany(input.companyId, updateData);
      return { url };
    }),

  all: adminProcedure.query(async () => {
    return db.getAllCompanies();
  }),

  updateStatus: adminProcedure
    .input(z.object({ id: z.number(), status: z.enum(["pending", "active", "blocked", "suspended"]) }))
    .mutation(async ({ input }) => {
      await db.updateCompany(input.id, { status: input.status });
      return { success: true };
    }),
});

// ─── Vehicle Router ──────────────────────────────────────────────────────────
const vehicleRouter = router({
  create: protectedProcedure
    .input(z.object({
      companyId: z.number(),
      name: z.string(),
      type: z.enum(["sedan", "van", "minibus", "bus", "suv", "luxury"]),
      capacity: z.number(),
      plateNumber: z.string(),
      pricePerKm: z.number().optional(),
      features: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await db.createVehicle({
        ...input,
        pricePerKm: input.pricePerKm?.toString() || "5.00",
      });
      return { id };
    }),

  byCompany: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return db.getVehiclesByCompany(input.companyId);
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      type: z.enum(["sedan", "van", "minibus", "bus", "suv", "luxury"]).optional(),
      capacity: z.number().optional(),
      plateNumber: z.string().optional(),
      pricePerKm: z.number().optional(),
      features: z.string().optional(),
      status: z.enum(["available", "busy", "maintenance", "inactive"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, pricePerKm, ...rest } = input;
      const data: any = { ...rest };
      if (pricePerKm !== undefined) data.pricePerKm = pricePerKm.toString();
      await db.updateVehicle(id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteVehicle(input.id);
      return { success: true };
    }),

  availability: protectedProcedure
    .input(z.object({ vehicleId: z.number(), startDate: z.string(), endDate: z.string() }))
    .query(async ({ input }) => {
      return db.getVehicleAvailability(input.vehicleId, input.startDate, input.endDate);
    }),

  setAvailability: protectedProcedure
    .input(z.object({
      vehicleId: z.number(),
      date: z.string(),
      status: z.enum(["available", "busy", "maintenance", "blocked"]),
    }))
    .mutation(async ({ input }) => {
      await db.setVehicleAvailability(input.vehicleId, input.date, input.status);
      return { success: true };
    }),
});

// ─── Driver Router ───────────────────────────────────────────────────────────
const driverRouter = router({
  create: protectedProcedure
    .input(z.object({
      companyId: z.number(),
      name: z.string(),
      phone: z.string().optional(),
      email: z.string().optional(),
      licenseNumber: z.string().optional(),
      vehicleId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await db.createDriver(input);
      return { id };
    }),

  byCompany: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return db.getDriversByCompany(input.companyId);
    }),

  myProfile: protectedProcedure.query(async ({ ctx }) => {
    return db.getDriverByUserId(ctx.user.id);
  }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      phone: z.string().optional(),
      vehicleId: z.number().optional(),
      status: z.enum(["active", "inactive", "on_trip", "off_duty"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateDriver(id, data);
      return { success: true };
    }),

  availableForCompany: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return db.getAvailableDrivers(input.companyId);
    }),

  startTrip: protectedProcedure
    .input(z.object({ bookingId: z.number(), startKm: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateBooking(input.bookingId, {
        status: "in_progress",
        startKm: input.startKm.toString(),
      });
      const booking = await db.getBookingById(input.bookingId);
      if (booking?.driverId) {
        await db.updateDriver(booking.driverId, { status: "on_trip" });
      }
      return { success: true };
    }),

  endTrip: protectedProcedure
    .input(z.object({ bookingId: z.number(), endKm: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateBooking(input.bookingId, {
        status: "completed",
        endKm: input.endKm.toString(),
      });
      const booking = await db.getBookingById(input.bookingId);
      if (booking?.driverId) {
        await db.updateDriver(booking.driverId, { status: "active" });
      }
      // Release vehicle
      if (booking?.vehicleId && booking?.date) {
        await db.setVehicleAvailability(booking.vehicleId, booking.date, "available");
      }
      // Move pending to balance for company
      if (booking?.companyId && booking?.companyEarning) {
        const company = await db.getCompanyById(booking.companyId);
        if (company) {
          const earning = parseFloat(booking.companyEarning as string || "0");
          const newBalance = parseFloat(company.walletBalance as string || "0") + earning;
          const newPending = Math.max(0, parseFloat(company.walletPending as string || "0") - earning);
          const newPaid = parseFloat(company.walletPaid as string || "0") + earning;
          await db.updateCompany(booking.companyId, {
            walletBalance: newBalance.toString(),
            walletPending: newPending.toString(),
            walletPaid: newPaid.toString(),
          });
        }
      }
      return { success: true };
    }),
});

// ─── Expense Router ──────────────────────────────────────────────────────────
const expenseRouter = router({
  create: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      driverId: z.number(),
      type: z.enum(["fuel", "toll", "parking", "food", "repair", "other"]),
      amount: z.number(),
      description: z.string().optional(),
      receiptBase64: z.string().optional(),
      receiptFileName: z.string().optional(),
      receiptContentType: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      let receiptUrl: string | undefined;
      if (input.receiptBase64 && input.receiptFileName) {
        const buffer = Buffer.from(input.receiptBase64, "base64");
        const key = `expenses/${input.bookingId}/${input.receiptFileName}`;
        const result = await storagePut(key, buffer, input.receiptContentType || "image/jpeg");
        receiptUrl = result.url;
      }
      const id = await db.createExpense({
        bookingId: input.bookingId,
        driverId: input.driverId,
        type: input.type,
        amount: input.amount.toString(),
        description: input.description,
        receiptUrl,
      });
      return { id };
    }),

  byBooking: protectedProcedure
    .input(z.object({ bookingId: z.number() }))
    .query(async ({ input }) => {
      return db.getExpensesByBooking(input.bookingId);
    }),

  byDriver: protectedProcedure
    .input(z.object({ driverId: z.number() }))
    .query(async ({ input }) => {
      return db.getExpensesByDriver(input.driverId);
    }),
});

// ─── Review Router ───────────────────────────────────────────────────────────
const reviewRouter = router({
  create: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) throw new TRPCError({ code: "NOT_FOUND" });

      const id = await db.createReview({
        bookingId: input.bookingId,
        customerId: ctx.user.id,
        companyId: booking.companyId || undefined,
        driverId: booking.driverId || undefined,
        rating: input.rating,
        comment: input.comment,
      });
      return { id };
    }),

  byCompany: publicProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return db.getReviewsByCompany(input.companyId);
    }),

  all: adminProcedure.query(async () => {
    return db.getAllReviews();
  }),

  updateStatus: adminProcedure
    .input(z.object({ id: z.number(), status: z.enum(["active", "flagged", "deleted"]) }))
    .mutation(async ({ input }) => {
      await db.updateReviewStatus(input.id, input.status);
      return { success: true };
    }),
});

// ─── Route Management Router ─────────────────────────────────────────────────
const routeRouter = router({
  create: protectedProcedure
    .input(z.object({
      companyId: z.number(),
      fromCity: z.string(),
      toCity: z.string(),
      distance: z.number().optional(),
      duration: z.string().optional(),
      fixedPrice: z.number().optional(),
      vehicleType: z.enum(["sedan", "van", "minibus", "bus", "suv", "luxury"]).optional(),
      overnightCost: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await db.createRoute({
        ...input,
        distance: input.distance?.toString(),
        fixedPrice: input.fixedPrice?.toString(),
        overnightCost: input.overnightCost?.toString(),
      });
      return { id };
    }),

  byCompany: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return db.getRoutesByCompany(input.companyId);
    }),

  all: publicProcedure.query(async () => {
    return db.getAllRoutes();
  }),

  popular: publicProcedure.query(async () => {
    const routes = await db.getAllRoutes();
    return routes.filter((r: any) => r.isActive).slice(0, 6);
  }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      fromCity: z.string().optional(),
      toCity: z.string().optional(),
      fixedPrice: z.number().optional(),
      vehicleType: z.enum(["sedan", "van", "minibus", "bus", "suv", "luxury"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, fixedPrice, ...rest } = input;
      const data: any = { ...rest };
      if (fixedPrice !== undefined) data.fixedPrice = fixedPrice.toString();
      await db.updateRoute(id, data);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteRoute(input.id);
      return { success: true };
    }),
});

// ─── Notification Router ─────────────────────────────────────────────────────
const notificationRouter = router({
  my: protectedProcedure.query(async ({ ctx }) => {
    return db.getNotificationsByUser(ctx.user.id);
  }),

  markRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.markNotificationRead(input.id);
      return { success: true };
    }),
});

// ─── Admin Router ────────────────────────────────────────────────────────────
const adminRouter = router({
  stats: adminProcedure.query(async () => {
    return db.getAdminStats();
  }),

  recentBookings: adminProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      return db.getRecentBookings(input.limit || 10);
    }),

  assignDriver: adminProcedure
    .input(z.object({ bookingId: z.number(), driverId: z.number() }))
    .mutation(async ({ input }) => {
      const driver = await db.getDriverById(input.driverId);
      if (!driver) throw new TRPCError({ code: "NOT_FOUND", message: "Chauffeur non trouvé" });
      if (driver.status !== "active") throw new TRPCError({ code: "BAD_REQUEST", message: "Chauffeur non disponible" });

      await db.updateBooking(input.bookingId, {
        driverId: input.driverId,
        status: "assigned",
      });

      // Notify
      const booking = await db.getBookingById(input.bookingId);
      if (booking?.customerId) {
        await db.createNotification({
          userId: booking.customerId,
          type: "driver_assigned",
          title: "Chauffeur assigné",
          message: `Le chauffeur ${driver.name} a été assigné à votre réservation #${input.bookingId}.`,
          relatedBookingId: input.bookingId,
        });
      }

      return { success: true };
    }),

  overrideBooking: adminProcedure
    .input(z.object({
      bookingId: z.number(),
      status: z.string().optional(),
      driverId: z.number().optional(),
      vehicleId: z.number().optional(),
      companyId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const { bookingId, ...data } = input;
      await db.updateBooking(bookingId, data as any);
      return { success: true };
    }),

  blockCompany: adminProcedure
    .input(z.object({ companyId: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateCompany(input.companyId, { status: "blocked" });
      return { success: true };
    }),

  unblockCompany: adminProcedure
    .input(z.object({ companyId: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateCompany(input.companyId, { status: "active" });
      return { success: true };
    }),

  approveCompany: adminProcedure
    .input(z.object({ companyId: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateCompany(input.companyId, { status: "active" });
      return { success: true };
    }),

  updateCommission: adminProcedure
    .input(z.object({ companyId: z.number(), rate: z.number() }))
    .mutation(async ({ input }) => {
      await db.updateCompany(input.companyId, { commissionRate: input.rate.toString() });
      return { success: true };
    }),

  allDrivers: adminProcedure.query(async () => {
    return db.getAllDrivers();
  }),

  allVehicles: adminProcedure.query(async () => {
    return db.getAllVehicles();
  }),

  allCompanies: adminProcedure.query(async () => {
    return db.getAllCompanies();
  }),

  allReviews: adminProcedure.query(async () => {
    return db.getAllReviews();
  }),

  deleteReview: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteReview(input.id);
      return { success: true };
    }),

  refundBooking: adminProcedure
    .input(z.object({ bookingId: z.number(), reason: z.string().optional() }))
    .mutation(async ({ input }) => {
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Réservation non trouvée" });
      if (booking.status === "refunded") throw new TRPCError({ code: "BAD_REQUEST", message: "Déjà remboursée" });

      // Update booking status
      await db.updateBooking(input.bookingId, { status: "refunded", cancelReason: input.reason || "Remboursement admin" });

      // Update payment record if exists
      const payment = await db.getPaymentByBooking(input.bookingId);
      if (payment) {
        await db.updatePayment(payment.id, { status: "refunded" });
      }

      // Adjust company wallet if applicable
      if (booking.companyId && booking.companyEarning) {
        const company = await db.getCompanyById(booking.companyId);
        if (company) {
          const earning = parseFloat(booking.companyEarning as string || "0");
          const currentBalance = parseFloat(company.walletBalance as string || "0");
          const newBalance = Math.max(0, currentBalance - earning);
          await db.updateCompany(booking.companyId, { walletBalance: newBalance.toString() });
        }
      }

      // Release vehicle availability
      if (booking.vehicleId && booking.date) {
        await db.releaseVehicleAvailability(booking.vehicleId, booking.date);
      }

      // Notify customer
      if (booking.customerId) {
        await db.createNotification({
          userId: booking.customerId,
          type: "payment_received",
          title: "Remboursement effectué",
          message: `Votre réservation #${input.bookingId} a été remboursée. ${input.reason || ""}`,
          relatedBookingId: input.bookingId,
        });
      }

      return { success: true };
    }),

  allUsers: adminProcedure.query(async () => {
    return db.getAllUsers();
  }),

  updateUserRole: adminProcedure
    .input(z.object({ userId: z.number(), role: z.enum(["user", "admin", "customer", "company", "driver"]) }))
    .mutation(async ({ input }) => {
      await db.updateUserRole(input.userId, input.role);
      return { success: true };
    }),

  // Disputes
  allDisputes: adminProcedure.query(async () => {
    return db.getAllDisputes();
  }),

  createDispute: protectedProcedure
    .input(z.object({ bookingId: z.number(), issue: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const id = await db.createDispute({ bookingId: input.bookingId, raisedBy: ctx.user.id, issue: input.issue });
      return { id };
    }),

  resolveDispute: adminProcedure
    .input(z.object({ id: z.number(), status: z.enum(["investigating", "resolved", "closed"]), resolution: z.string().optional() }))
    .mutation(async ({ input }) => {
      await db.updateDispute(input.id, { status: input.status, resolution: input.resolution });
      return { success: true };
    }),

  // Settings
  getSetting: adminProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }) => {
      return db.getSetting(input.key);
    }),

  setSetting: adminProcedure
    .input(z.object({ key: z.string(), value: z.string() }))
    .mutation(async ({ input }) => {
      await db.setSetting(input.key, input.value);
      return { success: true };
    }),
});

// ─── Main Router ─────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),

    register: publicProcedure
      .input(z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["customer", "company"]).default("customer"),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.findUserByEmail(input.email);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Email already in use" });

        const hashed = await hashPassword(input.password);
        const userId = await db.createLocalUser({
          name: input.name,
          email: input.email,
          password: hashed,
          role: input.role,
        });

        // If company role, create pending company record
        if (input.role === "company" && userId) {
          await db.createCompany({ userId, name: input.name, email: input.email, status: "pending" });
        }

        const user = await db.getUserById(userId!);
        if (!user) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        // Create JWT session
        const token = await new SignJWT({ userId: user.id, role: user.role })
          .setProtectedHeader({ alg: "HS256" })
          .setExpirationTime("30d")
          .sign(JWT_SECRET);

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("local_session", token, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });

        const { password: _, ...safeUser } = user as any;
        return safeUser;
      }),

    login: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const user = await db.findUserByEmail(input.email);
        if (!user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
        if (!user.password) throw new TRPCError({ code: "UNAUTHORIZED", message: "Use your original login method" });

        const valid = await verifyPassword(input.password, user.password);
        if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });

        if (user.status === "blocked") throw new TRPCError({ code: "FORBIDDEN", message: "Account blocked" });

        const token = await new SignJWT({ userId: user.id, role: user.role })
          .setProtectedHeader({ alg: "HS256" })
          .setExpirationTime("30d")
          .sign(JWT_SECRET);

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie("local_session", token, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });

        const { password: _, ...safeUser } = user as any;
        return safeUser;
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      ctx.res.clearCookie("local_session", { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  search: searchRouter,
  booking: bookingRouter,
  payment: paymentRouter,
  company: companyRouter,
  vehicle: vehicleRouter,
  driver: driverRouter,
  expense: expenseRouter,
  review: reviewRouter,
  route: routeRouter,
  notification: notificationRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
