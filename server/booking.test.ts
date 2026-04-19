import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createMockContext(role: string = "user", id: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id,
    openId: `test-user-${id}`,
    email: `test${id}@example.com`,
    name: `Test User ${id}`,
    loginMethod: "manus",
    role: role as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as any,
  };
}

// ─── Auth Tests ──────────────────────────────────────────────────────────────
describe("Auth Router", () => {
  it("me returns user when authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const user = await caller.auth.me();
    expect(user).toBeTruthy();
    expect(user?.email).toBe("test1@example.com");
  });

  it("me returns null when not authenticated", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const user = await caller.auth.me();
    expect(user).toBeNull();
  });
});

// ─── Search & Pricing Tests ─────────────────────────────────────────────────
describe("Search Router", () => {
  it("searchVehicles returns structured results with pricing", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.search.searchVehicles({
      from: "Marrakech",
      to: "Essaouira",
      date: "2026-08-01",
      passengers: 2,
    });
    expect(result).toHaveProperty("results");
    expect(result).toHaveProperty("distance");
    expect(result).toHaveProperty("duration");
    expect(result).toHaveProperty("from", "Marrakech");
    expect(result).toHaveProperty("to", "Essaouira");
    expect(Array.isArray(result.results)).toBe(true);

    // If results exist, verify pricing structure
    if (result.results.length > 0) {
      const first = result.results[0];
      expect(first).toHaveProperty("basePrice");
      expect(first).toHaveProperty("commission");
      expect(first).toHaveProperty("totalPrice");
      expect(first).toHaveProperty("companyEarning");
      expect(first.totalPrice).toBeGreaterThan(0);
      expect(first.totalPrice).toBeGreaterThanOrEqual(first.basePrice);
      // Results should be sorted by price (cheapest first)
      for (let i = 1; i < result.results.length; i++) {
        expect(result.results[i].totalPrice).toBeGreaterThanOrEqual(result.results[i - 1].totalPrice);
      }
    }
  });

  it("autocomplete returns predictions", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.search.autocomplete({ query: "Marr" });
    expect(result).toHaveProperty("predictions");
    expect(Array.isArray(result.predictions)).toBe(true);
  });
});

// ─── Booking Tests ──────────────────────────────────────────────────────────
describe("Booking Router", () => {
  it("all bookings returns array for admin", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    const results = await caller.booking.all();
    expect(Array.isArray(results)).toBe(true);
  });

  it("all bookings rejects non-admin", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.booking.all()).rejects.toThrow();
  });

  it("myBookings requires authentication", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.booking.myBookings()).rejects.toThrow();
  });

  it("myBookings returns array for authenticated user", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    const results = await caller.booking.myBookings();
    expect(Array.isArray(results)).toBe(true);
  });
});

// ─── Company Tests ──────────────────────────────────────────────────────────
describe("Company Router", () => {
  it("getById returns company data for seeded company", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const company = await caller.company.getById({ id: 1 });
    if (company) {
      expect(company).toHaveProperty("name");
      expect(company).toHaveProperty("city");
      expect(company).toHaveProperty("walletBalance");
    }
  });

  it("all companies returns array for admin", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    const results = await caller.company.all();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });

  it("all companies rejects non-admin", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.company.all()).rejects.toThrow();
  });
});

// ─── Route Tests ────────────────────────────────────────────────────────────
describe("Route Router", () => {
  it("all routes returns array with seeded data", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const results = await caller.route.all();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    if (results.length > 0) {
      expect(results[0]).toHaveProperty("fromCity");
      expect(results[0]).toHaveProperty("toCity");
    }
  });
});

// ─── Admin Router Tests ─────────────────────────────────────────────────────
describe("Admin Router", () => {
  it("stats returns dashboard data for admin", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.admin.stats();
    expect(stats).toHaveProperty("totalBookings");
    expect(stats).toHaveProperty("totalRevenue");
    expect(stats).toHaveProperty("totalCommission");
    expect(stats).toHaveProperty("activeCompanies");
    expect(stats).toHaveProperty("totalUsers");
    expect(typeof stats.totalBookings).toBe("number");
  });

  it("rejects non-admin users for stats", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow();
  });

  it("allDrivers returns array for admin", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    const drivers = await caller.admin.allDrivers();
    expect(Array.isArray(drivers)).toBe(true);
    expect(drivers.length).toBeGreaterThan(0);
  });

  it("allVehicles returns array for admin", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    const vehicles = await caller.admin.allVehicles();
    expect(Array.isArray(vehicles)).toBe(true);
    expect(vehicles.length).toBeGreaterThan(0);
  });

  it("getSetting returns value for existing key", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    const value = await caller.admin.getSetting({ key: "default_commission_rate" });
    expect(value).toBe("10");
  });

  it("setSetting updates value", async () => {
    const ctx = createMockContext("admin");
    const caller = appRouter.createCaller(ctx);
    await caller.admin.setSetting({ key: "default_commission_rate", value: "15" });
    const value = await caller.admin.getSetting({ key: "default_commission_rate" });
    expect(value).toBe("15");
    // Reset
    await caller.admin.setSetting({ key: "default_commission_rate", value: "10" });
  });

  it("refundBooking rejects non-admin", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.refundBooking({ bookingId: 999 })).rejects.toThrow();
  });

  it("blockCompany rejects non-admin", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.blockCompany({ companyId: 1 })).rejects.toThrow();
  });

  it("updateCommission rejects non-admin", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.updateCommission({ companyId: 1, rate: 15 })).rejects.toThrow();
  });
});

// ─── Notification Tests ─────────────────────────────────────────────────────
describe("Notification Router", () => {
  it("my notifications requires auth", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.notification.my()).rejects.toThrow();
  });

  it("my notifications returns array for auth user", async () => {
    const ctx = createMockContext("user");
    const caller = appRouter.createCaller(ctx);
    const results = await caller.notification.my();
    expect(Array.isArray(results)).toBe(true);
  });
});
