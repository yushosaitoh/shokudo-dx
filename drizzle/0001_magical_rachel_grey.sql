CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`invoiceNumber` varchar(64),
	`vendorName` varchar(255),
	`amount` decimal(12,2),
	`taxAmount` decimal(12,2),
	`totalAmount` decimal(12,2),
	`invoiceDate` varchar(32),
	`dueDate` varchar(32),
	`category` enum('食材仕入','飲料仕入','消耗品費','水道光熱費','通信費','広告宣伝費','修繕費','その他') DEFAULT 'その他',
	`status` enum('processing','completed','failed','pending') NOT NULL DEFAULT 'pending',
	`fileUrl` text,
	`fileKey` varchar(512),
	`fileName` varchar(255),
	`mimeType` varchar(64),
	`aiExtractedData` json,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shop_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`shopName` varchar(255) NOT NULL DEFAULT '',
	`ownerName` varchar(255) DEFAULT '',
	`email` varchar(320) DEFAULT '',
	`phone` varchar(32) DEFAULT '',
	`address` text DEFAULT (''),
	`businessType` varchar(64) DEFAULT '',
	`fiscalMonthStart` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shop_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeCustomerId` varchar(128),
	`stripeSubscriptionId` varchar(128),
	`planId` enum('free','standard','premium','enterprise') NOT NULL DEFAULT 'free',
	`status` enum('active','inactive','trialing','past_due','canceled','unpaid') NOT NULL DEFAULT 'inactive',
	`billingCycle` enum('monthly','yearly') DEFAULT 'monthly',
	`currentPeriodStart` bigint,
	`currentPeriodEnd` bigint,
	`cancelAtPeriodEnd` int DEFAULT 0,
	`monthlyInvoiceLimit` int DEFAULT 10,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`)
);
