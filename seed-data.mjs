import mysql from "mysql2/promise";
import dotenv from "dotenv";
import crypto from "crypto";
dotenv.config();

// Simple password hash (salt:hash format)
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHmac("sha256", salt).update(password).digest("hex");
  return `${salt}:${hash}`;
}

async function seed() {
  console.log("🌱 Seeding TransportBook database...");
  const conn = await mysql.createConnection(process.env.DATABASE_URL);

  // ── 1. Test Users ─────────────────────────────────────────────────────────
  const pwd = hashPassword("password123");
  const testUsers = [
    ["local_admin",    "Admin TransportBook", "admin@transbook.ma",    pwd, "admin",    "local"],
    ["local_company",  "Atlas Transfers",     "company@transbook.ma",  pwd, "company",  "local"],
    ["local_driver",   "Mohamed Alami",       "driver@transbook.ma",   pwd, "driver",   "local"],
    ["local_customer", "Sarah Johnson",       "customer@transbook.ma", pwd, "customer", "local"],
  ];
  for (const u of testUsers) {
    await conn.execute(
      `INSERT INTO users (openId, name, email, password, role, loginMethod, status, createdAt, updatedAt, lastSignedIn)
       VALUES (?, ?, ?, ?, ?, ?, 'active', NOW(), NOW(), NOW())
       ON DUPLICATE KEY UPDATE name=VALUES(name), password=VALUES(password), role=VALUES(role)`,
      u
    );
  }
  console.log("✅ Test users seeded (password: password123)");

  // ── 2. Companies ──────────────────────────────────────────────────────────
  const companies = [
    [2, "Atlas Transfers",            "Marrakech",  "0661-234567", "contact@atlas-transfers.ma",  "active",  4.8, 10.00, 15000, 2000, 8000],
    [2, "Casablanca Premium",         "Casablanca", "0662-345678", "info@casa-premium.ma",         "active",  4.6, 12.00, 12000, 1500, 6000],
    [2, "Agadir VIP Shuttles",        "Agadir",     "0663-456789", "contact@agadir-vip.ma",        "active",  4.9, 10.00, 18000, 3000, 9000],
    [2, "Fes Imperial Tours",         "Fes",        "0664-567890", "info@fes-imperial.ma",         "active",  4.7, 11.00, 10000, 1000, 5000],
    [2, "Tanger Nord Express",        "Tanger",     "0665-678901", "contact@tanger-nord.ma",       "pending", 0.0, 10.00,     0,    0,    0],
  ];
  for (const c of companies) {
    await conn.execute(
      `INSERT INTO companies (userId, name, city, phone, email, status, rating, commissionRate, walletBalance, walletPending, walletPaid, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      c
    );
  }
  console.log("✅ Companies seeded");

  // ── 3. Vehicles with photos ───────────────────────────────────────────────
  const vehicles = [
    // Company 1 — Atlas Transfers (Marrakech)
    [1, "Mercedes E-Class 2023",  "sedan",   4, "A-12345-1", "available", 5.50, 2023, "https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&q=80", '["ac","wifi","water"]'],
    [1, "Mercedes Sprinter 2023", "van",     8, "A-23456-1", "available", 3.50, 2023, "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80", '["ac","wifi","water","child_seat"]'],
    [1, "Toyota Hiace 2022",      "minibus", 14,"A-34567-1", "available", 2.50, 2022, "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&q=80",    '["ac","water"]'],
    [1, "Mercedes S-Class 2023",  "luxury",  4, "A-45678-1", "available", 8.00, 2023, "https://images.unsplash.com/photo-1583267746897-2cf415887172?w=600&q=80", '["ac","wifi","water","usb"]'],
    [1, "Toyota Land Cruiser 2022","suv",    6, "A-56789-1", "available", 6.00, 2022, "https://images.unsplash.com/photo-1551830820-330a71b99659?w=600&q=80",    '["ac","wifi"]'],
    // Company 2 — Casablanca Premium
    [2, "BMW 5 Series 2023",      "sedan",   4, "B-12345-2", "available", 6.00, 2023, "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80",    '["ac","wifi","water"]'],
    [2, "Ford Transit 2023",      "van",     9, "B-23456-2", "available", 3.00, 2023, "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80", '["ac","wifi","child_seat"]'],
    [2, "Mercedes Vito 2022",     "van",     7, "B-34567-2", "available", 3.50, 2022, "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80", '["ac","water"]'],
    // Company 3 — Agadir VIP
    [3, "Toyota Camry 2024",      "sedan",   4, "C-12345-3", "available", 5.00, 2024, "https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&q=80", '["ac","wifi","water"]'],
    [3, "Mercedes Sprinter 2024", "van",     8, "C-23456-3", "available", 3.50, 2024, "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&q=80", '["ac","wifi","water","child_seat"]'],
  ];
  for (const v of vehicles) {
    await conn.execute(
      `INSERT INTO vehicles (companyId, name, type, capacity, plateNumber, status, pricePerKm, year, imageUrl, features, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      v
    );
  }
  console.log("✅ Vehicles seeded with photos");

  // ── 4. Drivers ────────────────────────────────────────────────────────────
  const drivers = [
    [1, "Ahmed Benali",   "0661-111111", "ahmed@atlas.ma",    "DL-MA-001", 1, "active", 4.9, '["arabic","french","english"]'],
    [1, "Youssef Amrani", "0662-222222", "youssef@atlas.ma",  "DL-MA-002", 2, "active", 4.7, '["arabic","french"]'],
    [2, "Karim Tazi",     "0663-333333", "karim@casa.ma",     "DL-MA-003", 6, "active", 4.6, '["arabic","french","english"]'],
    [3, "Omar Fassi",     "0664-444444", "omar@agadir.ma",    "DL-MA-004", 9, "active", 4.8, '["arabic","french","english","spanish"]'],
    [4, "Hassan Alaoui",  "0665-555555", "hassan@fes.ma",     "DL-MA-005", null, "active", 4.5, '["arabic","french"]'],
  ];
  for (const d of drivers) {
    await conn.execute(
      `INSERT INTO drivers (companyId, name, phone, email, licenseNumber, vehicleId, status, rating, languages, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      d
    );
  }
  console.log("✅ Drivers seeded");

  // ── 5. Routes ─────────────────────────────────────────────────────────────
  const routes = [
    // Airport transfers
    [1, "Marrakech Airport (RAK)", "Marrakech City Center", 8,   "20 min",  150, "sedan"],
    [2, "Casablanca Airport (CMN)","Casablanca City Center", 30, "30 min",  200, "sedan"],
    [3, "Agadir Airport (AGA)",    "Agadir City Center",    12,  "20 min",  150, "sedan"],
    [3, "Agadir Airport (AGA)",    "Taghazout",             25,  "35 min",  200, "van"],
    // City to city
    [1, "Marrakech", "Agadir",      245, "3h 30min", 650,  "van"],
    [1, "Marrakech", "Essaouira",   190, "2h 30min", 500,  "van"],
    [1, "Marrakech", "Casablanca",  240, "3h",       700,  "sedan"],
    [1, "Marrakech", "Ouarzazate",  200, "3h",       600,  "suv"],
    [2, "Casablanca","Rabat",       90,  "1h 15min", 350,  "sedan"],
    [2, "Casablanca","Marrakech",   240, "3h",       750,  "van"],
    [3, "Agadir",    "Essaouira",   170, "2h 15min", 450,  "van"],
    [3, "Agadir",    "Taghazout",   20,  "30 min",   150,  "sedan"],
    [4, "Fes",       "Chefchaouen", 115, "2h",       450,  "sedan"],
    [4, "Fes",       "Meknes",      60,  "1h",       200,  "sedan"],
    [1, "Marrakech", "Merzouga",    550, "7h",      1500,  "suv"],
  ];
  for (const r of routes) {
    await conn.execute(
      `INSERT INTO routes (companyId, fromCity, toCity, distance, duration, fixedPrice, vehicleType, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())
       ON DUPLICATE KEY UPDATE fixedPrice=VALUES(fixedPrice)`,
      r
    );
  }
  console.log("✅ Routes seeded");

  // ── 6. Sample bookings ────────────────────────────────────────────────────
  const sampleBookings = [
    [4, 1, 1, 1, 1, "Marrakech Airport", "Riad Yasmine, Medina", "2026-04-10", "14:30", 2, "John Smith",    "+44 7911 123456", "TB-2026-00001", "completed", 150, 17, 167, 133],
    [4, 1, 2, 1, 1, "Marrakech",         "Agadir City Center",   "2026-04-12", "09:00", 3, "Emma Wilson",   "+33 6 12 34 56 78","TB-2026-00002","completed", 650, 75, 725, 575],
    [4, 2, 6, 2, 2, "Casablanca Airport","Hotel Sofitel Casa",   "2026-04-14", "16:00", 1, "Ahmed Karimi",  "+212 661 234567", "TB-2026-00003", "completed", 200, 24, 224, 176],
    [4, 1, 1, 1, 1, "Marrakech Airport", "Hotel Atlas Asni",     "2026-04-20", "11:30", 2, "Sarah Johnson", "+1 555 123 4567",  "TB-2026-00004","confirmed", 150, 17, 167, 133],
    [4, 3, 9, 3, 3, "Agadir Airport",    "Taghazout Bay Hotel",  "2026-04-22", "15:00", 4, "Lucas Martin",  "+34 612 345 678",  "TB-2026-00005","pending",   200, 23, 223, 177],
  ];
  for (const b of sampleBookings) {
    await conn.execute(
      `INSERT INTO bookings (customerId, companyId, vehicleId, driverId, routeId, pickup, dropoff, date, time, passengers, passengerName, passengerPhone, bookingRef, status, basePrice, commission, totalPrice, companyEarning, bookingType, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'private', NOW(), NOW())
       ON DUPLICATE KEY UPDATE status=VALUES(status)`,
      b
    );
  }
  console.log("✅ Sample bookings seeded");

  // ── 7. Reviews ────────────────────────────────────────────────────────────
  await conn.execute(`INSERT INTO reviews (bookingId, customerId, companyId, driverId, rating, comment, status, createdAt) VALUES (1, 4, 1, 1, 5, 'Excellent service! Driver was on time and very professional. Highly recommend Atlas Transfers.', 'active', NOW()) ON DUPLICATE KEY UPDATE rating=5`);
  await conn.execute(`INSERT INTO reviews (bookingId, customerId, companyId, driverId, rating, comment, status, createdAt) VALUES (2, 4, 1, 2, 5, 'Perfect trip from Marrakech to Agadir. Comfortable van, great driver who spoke excellent English.', 'active', NOW()) ON DUPLICATE KEY UPDATE rating=5`);
  await conn.execute(`INSERT INTO reviews (bookingId, customerId, companyId, driverId, rating, comment, status, createdAt) VALUES (3, 4, 2, 3, 4, 'Good service overall. Car was clean and driver was punctual. Would use again.', 'active', NOW()) ON DUPLICATE KEY UPDATE rating=4`);
  console.log("✅ Reviews seeded");

  // ── 8. Platform settings ──────────────────────────────────────────────────
  const settings = [
    ["default_commission_rate", "10"],
    ["platform_name", "TransportBook"],
    ["overnight_cost", "200"],
    ["support_phone", "+212 800 123 456"],
    ["support_email", "support@transbookapp.com"],
  ];
  for (const [k, v] of settings) {
    await conn.execute(
      `INSERT INTO platform_settings (settingKey, settingValue, settingUpdatedAt) VALUES (?, ?, NOW()) ON DUPLICATE KEY UPDATE settingValue=?`,
      [k, v, v]
    );
  }
  console.log("✅ Settings seeded");

  await conn.end();
  console.log("");
  console.log("🎉 Database seeded successfully!");
  console.log("");
  console.log("📋 Test accounts (password: password123):");
  console.log("   Admin:    admin@transbook.ma");
  console.log("   Company:  company@transbook.ma");
  console.log("   Driver:   driver@transbook.ma");
  console.log("   Customer: customer@transbook.ma");
}

seed().catch(e => { console.error("❌ Seed failed:", e.message); process.exit(1); });
