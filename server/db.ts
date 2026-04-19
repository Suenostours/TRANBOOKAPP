import { eq, and, desc, asc, sql, or, like, gte, lte, ne, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  companies, InsertCompany,
  vehicles, InsertVehicle,
  drivers, InsertDriver,
  routes, InsertRoute,
  bookings, InsertBooking,
  payments, InsertPayment,
  expenses, InsertExpense,
  reviews,
  vehicleAvailability,
  notifications,
  disputes,
  platformSettings,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod", "phone"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      (values as any)[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: number, role: "user" | "admin" | "customer" | "company" | "driver") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

export async function updateUserStatus(userId: number, status: "active" | "inactive" | "blocked") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ status }).where(eq(users.id, userId));
}

// ─── Companies ───────────────────────────────────────────────────────────────
export async function createCompany(data: InsertCompany) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(companies).values(data);
  return result[0].insertId;
}

export async function getCompanyByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(companies).where(eq(companies.userId, userId)).limit(1);
  return result[0] || null;
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result[0] || null;
}

export async function getAllCompanies() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(companies).orderBy(desc(companies.createdAt));
}

export async function updateCompany(id: number, data: Partial<InsertCompany>) {
  const db = await getDb();
  if (!db) return;
  await db.update(companies).set(data).where(eq(companies.id, id));
}

export async function updateCompanyWallet(companyId: number, field: "walletBalance" | "walletPending" | "walletPaid", amount: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(companies).set({ [field]: amount }).where(eq(companies.id, companyId));
}

// ─── Vehicles ────────────────────────────────────────────────────────────────
export async function createVehicle(data: InsertVehicle) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(vehicles).values(data);
  return result[0].insertId;
}

export async function getVehiclesByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vehicles).where(eq(vehicles.companyId, companyId)).orderBy(desc(vehicles.createdAt));
}

export async function getVehicleById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(vehicles).where(eq(vehicles.id, id)).limit(1);
  return result[0] || null;
}

export async function updateVehicle(id: number, data: Partial<InsertVehicle>) {
  const db = await getDb();
  if (!db) return;
  await db.update(vehicles).set(data).where(eq(vehicles.id, id));
}

export async function deleteVehicle(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(vehicles).where(eq(vehicles.id, id));
}

// ─── Drivers ─────────────────────────────────────────────────────────────────
export async function createDriver(data: InsertDriver) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(drivers).values(data);
  return result[0].insertId;
}

export async function getDriversByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(drivers).where(eq(drivers.companyId, companyId)).orderBy(desc(drivers.createdAt));
}

export async function getDriverById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(drivers).where(eq(drivers.id, id)).limit(1);
  return result[0] || null;
}

export async function getDriverByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(drivers).where(eq(drivers.userId, userId)).limit(1);
  return result[0] || null;
}

export async function updateDriver(id: number, data: Partial<InsertDriver>) {
  const db = await getDb();
  if (!db) return;
  await db.update(drivers).set(data).where(eq(drivers.id, id));
}

export async function getAvailableDrivers(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(drivers).where(and(eq(drivers.companyId, companyId), eq(drivers.status, "active")));
}

// ─── Routes ──────────────────────────────────────────────────────────────────
export async function createRoute(data: InsertRoute) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(routes).values(data);
  return result[0].insertId;
}

export async function getRoutesByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(routes).where(eq(routes.companyId, companyId)).orderBy(desc(routes.createdAt));
}

export async function getAllRoutes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(routes).where(eq(routes.isActive, 1));
}

export async function updateRoute(id: number, data: Partial<InsertRoute>) {
  const db = await getDb();
  if (!db) return;
  await db.update(routes).set(data).where(eq(routes.id, id));
}

export async function deleteRoute(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(routes).set({ isActive: 0 }).where(eq(routes.id, id));
}

export async function searchRoutes(from: string, to: string, vehicleType?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [
    like(routes.fromCity, `%${from}%`),
    like(routes.toCity, `%${to}%`),
    eq(routes.isActive, 1),
  ];
  if (vehicleType) {
    conditions.push(eq(routes.vehicleType, vehicleType as any));
  }
  return db.select().from(routes).where(and(...conditions));
}

// ─── Bookings ────────────────────────────────────────────────────────────────
export async function createBooking(data: InsertBooking) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(bookings).values(data);
  return result[0].insertId;
}

export async function getBookingById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
  return result[0] || null;
}

export async function getBookingsByCustomer(customerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).where(eq(bookings.customerId, customerId)).orderBy(desc(bookings.createdAt));
}

export async function getBookingsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).where(eq(bookings.companyId, companyId)).orderBy(desc(bookings.createdAt));
}

export async function getBookingsByDriver(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).where(eq(bookings.driverId, driverId)).orderBy(desc(bookings.createdAt));
}

export async function getAllBookings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).orderBy(desc(bookings.createdAt));
}

export async function updateBooking(id: number, data: Partial<InsertBooking>) {
  const db = await getDb();
  if (!db) return;
  await db.update(bookings).set(data).where(eq(bookings.id, id));
}

export async function getBookingsByStatus(status: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).where(eq(bookings.status, status as any)).orderBy(desc(bookings.createdAt));
}

// ─── Payments ────────────────────────────────────────────────────────────────
export async function createPayment(data: InsertPayment) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(payments).values(data);
  return result[0].insertId;
}

export async function getPaymentByBooking(bookingId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(payments).where(eq(payments.bookingId, bookingId)).limit(1);
  return result[0] || null;
}

export async function getAllPayments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).orderBy(desc(payments.createdAt));
}

export async function updatePayment(id: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) return;
  await db.update(payments).set(data).where(eq(payments.id, id));
}

// ─── Expenses ────────────────────────────────────────────────────────────────
export async function createExpense(data: InsertExpense) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(expenses).values(data);
  return result[0].insertId;
}

export async function getExpensesByBooking(bookingId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(expenses).where(eq(expenses.bookingId, bookingId));
}

export async function getExpensesByDriver(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(expenses).where(eq(expenses.driverId, driverId)).orderBy(desc(expenses.createdAt));
}

// ─── Reviews ─────────────────────────────────────────────────────────────────
export async function createReview(data: { bookingId: number; customerId: number; companyId?: number; driverId?: number; rating: number; comment?: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(reviews).values(data);
  return result[0].insertId;
}

export async function getReviewsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews).where(and(eq(reviews.companyId, companyId), eq(reviews.status, "active"))).orderBy(desc(reviews.createdAt));
}

export async function getAllReviews() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews).orderBy(desc(reviews.createdAt));
}

export async function updateReviewStatus(id: number, status: "active" | "flagged" | "deleted") {
  const db = await getDb();
  if (!db) return;
  await db.update(reviews).set({ status }).where(eq(reviews.id, id));
}

// ─── Vehicle Availability ────────────────────────────────────────────────────
export async function setVehicleAvailability(vehicleId: number, date: string, status: "available" | "busy" | "maintenance" | "blocked", bookingId?: number) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(vehicleAvailability).where(and(eq(vehicleAvailability.vehicleId, vehicleId), eq(vehicleAvailability.date, date))).limit(1);
  if (existing.length > 0) {
    await db.update(vehicleAvailability).set({ status, bookingId: bookingId || null }).where(eq(vehicleAvailability.id, existing[0].id));
  } else {
    await db.insert(vehicleAvailability).values({ vehicleId, date, status, bookingId });
  }
}

export async function getVehicleAvailability(vehicleId: number, startDate: string, endDate: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vehicleAvailability).where(and(eq(vehicleAvailability.vehicleId, vehicleId), gte(vehicleAvailability.date, startDate), lte(vehicleAvailability.date, endDate)));
}

export async function isVehicleAvailable(vehicleId: number, date: string) {
  const db = await getDb();
  if (!db) return true;
  const result = await db.select().from(vehicleAvailability).where(and(eq(vehicleAvailability.vehicleId, vehicleId), eq(vehicleAvailability.date, date), ne(vehicleAvailability.status, "available"))).limit(1);
  return result.length === 0;
}

// ─── Notifications ───────────────────────────────────────────────────────────
export async function createNotification(data: { userId: number; type: string; title: string; message?: string; relatedBookingId?: number }) {
  const db = await getDb();
  if (!db) return;
  await db.insert(notifications).values(data as any);
}

export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
}

export async function markNotificationRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: 1 }).where(eq(notifications.id, id));
}

// ─── Disputes ────────────────────────────────────────────────────────────────
export async function createDispute(data: { bookingId: number; raisedBy: number; issue: string }) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(disputes).values(data);
  return result[0].insertId;
}

export async function getAllDisputes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(disputes).orderBy(desc(disputes.createdAt));
}

export async function updateDispute(id: number, data: { status?: string; resolution?: string }) {
  const db = await getDb();
  if (!db) return;
  await db.update(disputes).set(data as any).where(eq(disputes.id, id));
}

// ─── Platform Settings ───────────────────────────────────────────────────────
export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
  return result[0]?.value || null;
}

export async function setSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
  if (existing.length > 0) {
    await db.update(platformSettings).set({ value }).where(eq(platformSettings.key, key));
  } else {
    await db.insert(platformSettings).values({ key, value });
  }
}

// ─── Stats (Admin) ───────────────────────────────────────────────────────────
export async function getAdminStats() {
  const db = await getDb();
  if (!db) return { totalBookings: 0, totalRevenue: "0", totalCommission: "0", activeCompanies: 0, activeDrivers: 0, totalUsers: 0 };
  const [bookingCount] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
  const [revenueSum] = await db.select({ total: sql<string>`COALESCE(SUM(totalPrice), 0)` }).from(bookings).where(eq(bookings.status, "completed"));
  const [commissionSum] = await db.select({ total: sql<string>`COALESCE(SUM(${payments.commission}), 0)` }).from(payments).where(eq(payments.status, "paid"));
  const [companyCount] = await db.select({ count: sql<number>`count(*)` }).from(companies).where(eq(companies.status, "active"));
  const [driverCount] = await db.select({ count: sql<number>`count(*)` }).from(drivers).where(eq(drivers.status, "active"));
  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  return {
    totalBookings: bookingCount.count,
    totalRevenue: revenueSum.total,
    totalCommission: commissionSum.total,
    activeCompanies: companyCount.count,
    activeDrivers: driverCount.count,
    totalUsers: userCount.count,
  };
}

export async function getRecentBookings(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bookings).orderBy(desc(bookings.createdAt)).limit(limit);
}

// ─── Search with pricing ─────────────────────────────────────────────────────
export async function searchAvailableVehicles(from: string, to: string, date: string, vehicleType?: string) {
  const db = await getDb();
  if (!db) return [];

  // Get matching routes
  const matchingRoutes = await searchRoutes(from, to, vehicleType);

  // Get all active companies
  const activeCompanies = await db.select().from(companies).where(eq(companies.status, "active"));
  const companyMap = new Map(activeCompanies.map(c => [c.id, c]));

  const results = [];
  for (const route of matchingRoutes) {
    const company = companyMap.get(route.companyId);
    if (!company) continue;

    // Get vehicles for this company and type
    const companyVehicles = await db.select().from(vehicles).where(
      and(
        eq(vehicles.companyId, route.companyId),
        eq(vehicles.status, "available"),
        vehicleType ? eq(vehicles.type, vehicleType as any) : undefined
      )
    );

    for (const vehicle of companyVehicles) {
      const available = await isVehicleAvailable(vehicle.id, date);
      if (!available) continue;

      results.push({
        route,
        vehicle,
        company,
      });
    }
  }

  return results;
}

// ─── Admin helpers ──────────────────────────────────────────────────────────
export async function getAllDrivers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(drivers).orderBy(desc(drivers.createdAt));
}

export async function getAllVehicles() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vehicles).orderBy(desc(vehicles.createdAt));
}

export async function deleteReview(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(reviews).set({ status: "deleted" }).where(eq(reviews.id, id));
}

export async function releaseVehicleAvailability(vehicleId: number, date: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(vehicleAvailability).set({ status: "available", bookingId: null }).where(and(eq(vehicleAvailability.vehicleId, vehicleId), eq(vehicleAvailability.date, date)));
}

// ─── Local Auth ───────────────────────────────────────────────────────────────
export async function findUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0] ?? null;
}

export async function createLocalUser(data: { name: string; email: string; password: string; role: "customer" | "company" }) {
  const db = await getDb();
  if (!db) throw new Error("DB not connected");
  const result = await db.insert(users).values({
    openId: `local_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role,
    loginMethod: "local",
    lastSignedIn: new Date(),
  });
  return (result as any)[0]?.insertId as number;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0] ?? null;
}
