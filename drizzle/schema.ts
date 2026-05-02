import {
  bigint,
  decimal,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Shop profiles - one per user (restaurant info)
 */
export const shopProfiles = mysqlTable("shop_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  shopName: varchar("shopName", { length: 255 }).notNull().default(""),
  ownerName: varchar("ownerName", { length: 255 }).default(""),
  email: varchar("email", { length: 320 }).default(""),
  phone: varchar("phone", { length: 32 }).default(""),
  address: text("address").default(""),
  businessType: varchar("businessType", { length: 64 }).default(""),
  fiscalMonthStart: int("fiscalMonthStart").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ShopProfile = typeof shopProfiles.$inferSelect;
export type InsertShopProfile = typeof shopProfiles.$inferInsert;

/**
 * Subscriptions - Stripe subscription state per user
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 128 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 128 }),
  planId: mysqlEnum("planId", ["light", "standard", "premium", "enterprise"]).default("light").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "trialing", "past_due", "canceled", "unpaid"]).default("inactive").notNull(),
  billingCycle: mysqlEnum("billingCycle", ["monthly", "yearly"]).default("monthly"),
  currentPeriodStart: bigint("currentPeriodStart", { mode: "number" }),
  currentPeriodEnd: bigint("currentPeriodEnd", { mode: "number" }),
  cancelAtPeriodEnd: int("cancelAtPeriodEnd").default(0),
  monthlyInvoiceLimit: int("monthlyInvoiceLimit").default(30),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Invoices - uploaded and AI-processed invoices
 */
export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 64 }),
  vendorName: varchar("vendorName", { length: 255 }),
  amount: decimal("amount", { precision: 12, scale: 2 }),
  taxAmount: decimal("taxAmount", { precision: 12, scale: 2 }),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }),
  invoiceDate: varchar("invoiceDate", { length: 32 }),
  dueDate: varchar("dueDate", { length: 32 }),
  category: mysqlEnum("category", [
    "食材仕入",
    "飲料仕入",
    "消耗品費",
    "水道光熱費",
    "通信費",
    "広告宣伝費",
    "修繕費",
    "その他",
  ]).default("その他"),
  status: mysqlEnum("status", ["processing", "completed", "failed", "pending"]).default("pending").notNull(),
  fileUrl: text("fileUrl"),
  fileKey: varchar("fileKey", { length: 512 }),
  fileName: varchar("fileName", { length: 255 }),
  mimeType: varchar("mimeType", { length: 64 }),
  aiExtractedData: json("aiExtractedData"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;