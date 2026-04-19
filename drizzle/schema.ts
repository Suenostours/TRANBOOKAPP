import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean as mysqlBoolean } from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  password: varchar("password", { length: 255 }), // bcrypt hash for local auth
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "customer", "company", "driver"]).default("customer").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "blocked"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Companies ───────────────────────────────────────────────────────────────
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  description: text("description"),
  logoUrl: text("logoUrl"),
  licenseDocUrl: text("licenseDocUrl"),
  insuranceDocUrl: text("insuranceDocUrl"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  totalReviews: int("totalReviews").default(0),
  walletBalance: decimal("walletBalance", { precision: 12, scale: 2 }).default("0"),
  walletPending: decimal("walletPending", { precision: 12, scale: 2 }).default("0"),
  walletPaid: decimal("walletPaid", { precision: 12, scale: 2 }).default("0"),
  commissionRate: decimal("commissionRate", { precision: 5, scale: 2 }).default("12.50"),
  status: mysqlEnum("status", ["pending", "active", "blocked", "suspended"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

// ─── Vehicles ────────────────────────────────────────────────────────────────
export const vehicles = mysqlTable("vehicles", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["sedan", "van", "minibus", "bus", "suv", "luxury"]).notNull(),
  capacity: int("capacity").notNull(),
  plateNumber: varchar("plateNumber", { length: 20 }).notNull(),
  imageUrl: text("imageUrl"),
  imageUrl2: text("imageUrl2"),
  imageUrl3: text("imageUrl3"),
  year: int("year"),
  insuranceExpiry: varchar("insuranceExpiry", { length: 20 }),
  technicalControlExpiry: varchar("technicalControlExpiry", { length: 20 }),
  pricePerKm: decimal("pricePerKm", { precision: 8, scale: 2 }).default("5.00"),
  features: text("features"), // JSON: ["wifi","ac","child_seat","water"]
  status: mysqlEnum("status", ["available", "busy", "maintenance", "inactive"]).default("available").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = typeof vehicles.$inferInsert;

// ─── Drivers ─────────────────────────────────────────────────────────────────
export const drivers = mysqlTable("drivers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  companyId: int("companyId").notNull(),
  vehicleId: int("vehicleId"),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  licenseNumber: varchar("licenseNumber", { length: 50 }),
  photoUrl: text("photoUrl"),
  languages: text("languages"), // JSON: ["arabic","french","english"]
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  totalTrips: int("totalTrips").default(0),
  status: mysqlEnum("status", ["active", "inactive", "on_trip", "off_duty"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = typeof drivers.$inferInsert;

// ─── Routes ──────────────────────────────────────────────────────────────────
export const routes = mysqlTable("routes", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  fromCity: varchar("fromCity", { length: 100 }).notNull(),
  toCity: varchar("toCity", { length: 100 }).notNull(),
  distance: decimal("distance", { precision: 10, scale: 2 }),
  duration: varchar("duration", { length: 50 }),
  fixedPrice: decimal("fixedPrice", { precision: 10, scale: 2 }),
  vehicleType: mysqlEnum("vehicleType", ["sedan", "van", "minibus", "bus", "suv", "luxury"]),
  overnightCost: decimal("overnightCost", { precision: 10, scale: 2 }).default("0"),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Route = typeof routes.$inferSelect;
export type InsertRoute = typeof routes.$inferInsert;

// ─── Bookings ────────────────────────────────────────────────────────────────
export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  bookingRef: varchar("bookingRef", { length: 20 }), // TB-2026-00001
  customerId: int("customerId").notNull(),
  companyId: int("companyId"),
  driverId: int("driverId"),
  vehicleId: int("vehicleId"),
  routeId: int("routeId"),
  pickup: varchar("pickup", { length: 255 }).notNull(),
  dropoff: varchar("dropoff", { length: 255 }).notNull(),
  pickupLat: decimal("pickupLat", { precision: 10, scale: 7 }),
  pickupLng: decimal("pickupLng", { precision: 10, scale: 7 }),
  dropoffLat: decimal("dropoffLat", { precision: 10, scale: 7 }),
  dropoffLng: decimal("dropoffLng", { precision: 10, scale: 7 }),
  date: varchar("date", { length: 20 }).notNull(),
  time: varchar("time", { length: 10 }),
  passengers: int("passengers").default(1),
  passengerName: varchar("passengerName", { length: 255 }),
  passengerPhone: varchar("passengerPhone", { length: 20 }),
  passengerEmail: varchar("passengerEmail", { length: 320 }),
  pickupSignName: varchar("pickupSignName", { length: 255 }),
  notes: text("notes"),
  vehicleType: mysqlEnum("bookingVehicleType", ["sedan", "van", "minibus", "bus", "suv", "luxury"]),
  distance: decimal("bookingDistance", { precision: 10, scale: 2 }),
  duration: varchar("bookingDuration", { length: 50 }),
  basePrice: decimal("basePrice", { precision: 10, scale: 2 }),
  commission: decimal("commission", { precision: 10, scale: 2 }),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }),
  companyEarning: decimal("companyEarning", { precision: 10, scale: 2 }),
  extras: text("extras"), // JSON: {"child_seat":true,"wifi":false}
  extrasPrice: decimal("extrasPrice", { precision: 10, scale: 2 }).default("0"),
  status: mysqlEnum("bookingStatus", ["pending", "confirmed", "assigned", "in_progress", "completed", "cancelled", "refunded", "no_show"]).default("pending").notNull(),
  bookingType: mysqlEnum("bookingType", ["private", "shared"]).default("private").notNull(),
  flightNumber: varchar("flightNumber", { length: 50 }),
  specialRequests: text("specialRequests"),
  cancelReason: text("cancelReason"),
  startKm: decimal("startKm", { precision: 10, scale: 1 }),
  endKm: decimal("endKm", { precision: 10, scale: 1 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = typeof bookings.$inferInsert;

// ─── Payments ────────────────────────────────────────────────────────────────
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  customerId: int("customerId").notNull(),
  companyId: int("companyId"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  commission: decimal("paymentCommission", { precision: 10, scale: 2 }).default("0"),
  companyAmount: decimal("companyAmount", { precision: 10, scale: 2 }).default("0"),
  method: mysqlEnum("method", ["card", "cash", "transfer", "deposit"]).default("card"),
  paymentType: mysqlEnum("paymentType", ["full", "deposit"]).default("full"),
  status: mysqlEnum("paymentStatus", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  transactionRef: varchar("transactionRef", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// ─── Expenses ────────────────────────────────────────────────────────────────
export const expenses = mysqlTable("expenses", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  driverId: int("driverId").notNull(),
  type: mysqlEnum("expenseType", ["fuel", "toll", "parking", "food", "repair", "other"]).notNull(),
  amount: decimal("expenseAmount", { precision: 10, scale: 2 }).notNull(),
  description: text("expenseDescription"),
  receiptUrl: text("receiptUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = typeof expenses.$inferInsert;

// ─── Reviews ─────────────────────────────────────────────────────────────────
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  customerId: int("customerId").notNull(),
  companyId: int("companyId"),
  driverId: int("driverId"),
  rating: int("rating").notNull(),
  comment: text("comment"),
  status: mysqlEnum("reviewStatus", ["active", "flagged", "deleted"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// ─── Vehicle Availability ────────────────────────────────────────────────────
export const vehicleAvailability = mysqlTable("vehicle_availability", {
  id: int("id").autoincrement().primaryKey(),
  vehicleId: int("vehicleId").notNull(),
  date: varchar("availDate", { length: 20 }).notNull(),
  status: mysqlEnum("availStatus", ["available", "busy", "maintenance", "blocked"]).default("available").notNull(),
  bookingId: int("bookingId"),
  note: text("availNote"),
});

export type VehicleAvailability = typeof vehicleAvailability.$inferSelect;

// ─── Notifications ───────────────────────────────────────────────────────────
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("notifType", ["booking_created", "driver_assigned", "trip_reminder", "payment_received", "booking_cancelled", "trip_started", "trip_completed", "review_received", "dispute_opened", "general"]).notNull(),
  title: varchar("notifTitle", { length: 255 }).notNull(),
  message: text("notifMessage"),
  isRead: int("isRead").default(0),
  relatedBookingId: int("relatedBookingId"),
  createdAt: timestamp("notifCreatedAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;

// ─── Disputes ────────────────────────────────────────────────────────────────
export const disputes = mysqlTable("disputes", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("disputeBookingId").notNull(),
  raisedBy: int("raisedBy").notNull(),
  issue: text("issue").notNull(),
  status: mysqlEnum("disputeStatus", ["open", "investigating", "resolved", "closed"]).default("open").notNull(),
  resolution: text("resolution"),
  createdAt: timestamp("disputeCreatedAt").defaultNow().notNull(),
  updatedAt: timestamp("disputeUpdatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Dispute = typeof disputes.$inferSelect;

// ─── Platform Settings ───────────────────────────────────────────────────────
export const platformSettings = mysqlTable("platform_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("settingKey", { length: 100 }).notNull().unique(),
  value: text("settingValue").notNull(),
  updatedAt: timestamp("settingUpdatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlatformSetting = typeof platformSettings.$inferSelect;
