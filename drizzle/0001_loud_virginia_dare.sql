CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customerId` int NOT NULL,
	`companyId` int,
	`driverId` int,
	`vehicleId` int,
	`routeId` int,
	`pickup` varchar(255) NOT NULL,
	`dropoff` varchar(255) NOT NULL,
	`pickupLat` decimal(10,7),
	`pickupLng` decimal(10,7),
	`dropoffLat` decimal(10,7),
	`dropoffLng` decimal(10,7),
	`date` varchar(20) NOT NULL,
	`time` varchar(10),
	`passengers` int DEFAULT 1,
	`passengerName` varchar(255),
	`passengerPhone` varchar(20),
	`passengerEmail` varchar(320),
	`pickupSignName` varchar(255),
	`notes` text,
	`bookingVehicleType` enum('sedan','van','minibus','bus','suv','luxury'),
	`bookingDistance` decimal(10,2),
	`bookingDuration` varchar(50),
	`basePrice` decimal(10,2),
	`commission` decimal(10,2),
	`totalPrice` decimal(10,2),
	`companyEarning` decimal(10,2),
	`bookingStatus` enum('pending','confirmed','assigned','in_progress','completed','cancelled','refunded','no_show') NOT NULL DEFAULT 'pending',
	`cancelReason` text,
	`startKm` decimal(10,1),
	`endKm` decimal(10,1),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`city` varchar(100),
	`phone` varchar(20),
	`email` varchar(320),
	`description` text,
	`logoUrl` text,
	`licenseDocUrl` text,
	`insuranceDocUrl` text,
	`rating` decimal(3,2) DEFAULT '0',
	`totalReviews` int DEFAULT 0,
	`walletBalance` decimal(12,2) DEFAULT '0',
	`walletPending` decimal(12,2) DEFAULT '0',
	`walletPaid` decimal(12,2) DEFAULT '0',
	`commissionRate` decimal(5,2) DEFAULT '12.50',
	`status` enum('pending','active','blocked','suspended') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `disputes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`disputeBookingId` int NOT NULL,
	`raisedBy` int NOT NULL,
	`issue` text NOT NULL,
	`disputeStatus` enum('open','investigating','resolved','closed') NOT NULL DEFAULT 'open',
	`resolution` text,
	`disputeCreatedAt` timestamp NOT NULL DEFAULT (now()),
	`disputeUpdatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `disputes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `drivers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`companyId` int NOT NULL,
	`vehicleId` int,
	`name` varchar(255) NOT NULL,
	`phone` varchar(20),
	`email` varchar(320),
	`licenseNumber` varchar(50),
	`photoUrl` text,
	`rating` decimal(3,2) DEFAULT '0',
	`totalTrips` int DEFAULT 0,
	`status` enum('active','inactive','on_trip','off_duty') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `drivers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingId` int NOT NULL,
	`driverId` int NOT NULL,
	`expenseType` enum('fuel','toll','parking','food','repair','other') NOT NULL,
	`expenseAmount` decimal(10,2) NOT NULL,
	`expenseDescription` text,
	`receiptUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`notifType` enum('booking_created','driver_assigned','trip_reminder','payment_received','booking_cancelled','trip_started','trip_completed','review_received','dispute_opened','general') NOT NULL,
	`notifTitle` varchar(255) NOT NULL,
	`notifMessage` text,
	`isRead` int DEFAULT 0,
	`relatedBookingId` int,
	`notifCreatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingId` int NOT NULL,
	`customerId` int NOT NULL,
	`companyId` int,
	`amount` decimal(10,2) NOT NULL,
	`paymentCommission` decimal(10,2) DEFAULT '0',
	`companyAmount` decimal(10,2) DEFAULT '0',
	`method` enum('card','cash','transfer','deposit') DEFAULT 'card',
	`paymentType` enum('full','deposit') DEFAULT 'full',
	`paymentStatus` enum('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
	`transactionRef` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`settingKey` varchar(100) NOT NULL,
	`settingValue` text NOT NULL,
	`settingUpdatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_settings_settingKey_unique` UNIQUE(`settingKey`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingId` int NOT NULL,
	`customerId` int NOT NULL,
	`companyId` int,
	`driverId` int,
	`rating` int NOT NULL,
	`comment` text,
	`reviewStatus` enum('active','flagged','deleted') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `routes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`fromCity` varchar(100) NOT NULL,
	`toCity` varchar(100) NOT NULL,
	`distance` decimal(10,2),
	`duration` varchar(50),
	`fixedPrice` decimal(10,2),
	`vehicleType` enum('sedan','van','minibus','bus','suv','luxury'),
	`overnightCost` decimal(10,2) DEFAULT '0',
	`isActive` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `routes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicle_availability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vehicleId` int NOT NULL,
	`availDate` varchar(20) NOT NULL,
	`availStatus` enum('available','busy','maintenance','blocked') NOT NULL DEFAULT 'available',
	`bookingId` int,
	`availNote` text,
	CONSTRAINT `vehicle_availability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('sedan','van','minibus','bus','suv','luxury') NOT NULL,
	`capacity` int NOT NULL,
	`plateNumber` varchar(20) NOT NULL,
	`imageUrl` text,
	`pricePerKm` decimal(8,2) DEFAULT '5.00',
	`features` text,
	`status` enum('available','busy','maintenance','inactive') NOT NULL DEFAULT 'available',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','customer','company','driver') NOT NULL DEFAULT 'customer';--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `status` enum('active','inactive','blocked') DEFAULT 'active' NOT NULL;