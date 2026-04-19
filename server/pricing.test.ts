import { describe, expect, it } from "vitest";
import { calculatePrice } from "./routers";

describe("Pricing Engine - calculatePrice", () => {
  it("calculates km-based price when no fixed price", () => {
    const result = calculatePrice(200, 5, null, 10);
    // kmPrice = 200 * 5 = 1000
    // basePrice = 1000 (no fixed price)
    // commission = 1000 * 0.10 = 100
    // totalPrice = 1000 + 100 = 1100
    expect(result.basePrice).toBe(1000);
    expect(result.commission).toBe(100);
    expect(result.totalPrice).toBe(1100);
    expect(result.companyEarning).toBe(1000);
  });

  it("uses fixed price when it is cheaper than km price", () => {
    const result = calculatePrice(200, 5, 800, 10);
    // kmPrice = 200 * 5 = 1000
    // fixedPrice = 800 < 1000 → use fixed
    // basePrice = 800
    // commission = 800 * 0.10 = 80
    // totalPrice = 800 + 80 = 880
    expect(result.basePrice).toBe(800);
    expect(result.commission).toBe(80);
    expect(result.totalPrice).toBe(880);
    expect(result.companyEarning).toBe(800);
  });

  it("uses km price when fixed price is more expensive", () => {
    const result = calculatePrice(100, 5, 800, 10);
    // kmPrice = 100 * 5 = 500
    // fixedPrice = 800 > 500 → use km price
    // basePrice = 500
    expect(result.basePrice).toBe(500);
    expect(result.totalPrice).toBe(550);
  });

  it("commission is invisible to customer (included in totalPrice)", () => {
    const result = calculatePrice(100, 10, null, 12.5);
    // basePrice = 1000
    // commission = 1000 * 0.125 = 125
    // totalPrice = 1125 (customer sees this)
    // companyEarning = 1000 (company sees this)
    expect(result.totalPrice).toBe(result.basePrice + result.commission);
    expect(result.companyEarning).toBe(result.basePrice);
    expect(result.commission).toBe(125);
  });

  it("handles zero distance", () => {
    const result = calculatePrice(0, 5, null, 10);
    expect(result.basePrice).toBe(0);
    expect(result.totalPrice).toBe(0);
    expect(result.commission).toBe(0);
  });

  it("handles zero commission rate", () => {
    const result = calculatePrice(100, 5, null, 0);
    expect(result.basePrice).toBe(500);
    expect(result.commission).toBe(0);
    expect(result.totalPrice).toBe(500);
    expect(result.companyEarning).toBe(500);
  });

  it("always shows cheapest price (min of km vs fixed)", () => {
    // Test with various combinations
    const scenarios = [
      { dist: 300, ppkm: 4, fixed: 1000, expected: 1000 },  // fixed cheaper
      { dist: 300, ppkm: 4, fixed: 1500, expected: 1200 },  // km cheaper
      { dist: 50, ppkm: 10, fixed: 400, expected: 400 },     // fixed cheaper
      { dist: 50, ppkm: 10, fixed: 600, expected: 500 },     // km cheaper
    ];
    for (const s of scenarios) {
      const result = calculatePrice(s.dist, s.ppkm, s.fixed, 0);
      expect(result.basePrice).toBe(s.expected);
    }
  });

  it("rounds to 2 decimal places", () => {
    const result = calculatePrice(33, 3.33, null, 7.77);
    // Should be rounded
    expect(result.basePrice).toBe(Math.round(33 * 3.33 * 100) / 100);
    const expectedCommission = Math.round(result.basePrice * 7.77) / 100;
    expect(result.commission).toBe(expectedCommission);
  });
});
