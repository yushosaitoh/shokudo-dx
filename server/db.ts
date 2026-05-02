import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, invoices, shopProfiles, subscriptions, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ─── Shop Profiles ───────────────────────────────────────────────────────────

export async function getShopProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(shopProfiles).where(eq(shopProfiles.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function upsertShopProfile(userId: number, data: {
  shopName?: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  address?: string;
  businessType?: string;
  fiscalMonthStart?: number;
}) {
  const db = await getDb();
  if (!db) return null;
  const existing = await getShopProfile(userId);
  if (existing) {
    await db.update(shopProfiles).set(data).where(eq(shopProfiles.userId, userId));
  } else {
    await db.insert(shopProfiles).values({ userId, shopName: data.shopName ?? "", ...data });
  }
  return getShopProfile(userId);
}

// ─── Subscriptions ───────────────────────────────────────────────────────────

export async function getSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function upsertSubscription(userId: number, data: Partial<typeof subscriptions.$inferInsert>) {
  const db = await getDb();
  if (!db) return null;
  const existing = await getSubscription(userId);
  if (existing) {
    await db.update(subscriptions).set(data).where(eq(subscriptions.userId, userId));
  } else {
    await db.insert(subscriptions).values({ userId, ...data } as typeof subscriptions.$inferInsert);
  }
  return getSubscription(userId);
}

export async function getSubscriptionByStripeCustomerId(stripeCustomerId: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(subscriptions)
    .where(eq(subscriptions.stripeCustomerId, stripeCustomerId)).limit(1);
  return rows[0] ?? null;
}

export async function getSubscriptionByStripeSubscriptionId(stripeSubscriptionId: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(subscriptions)
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId)).limit(1);
  return rows[0] ?? null;
}

// ─── Invoices ────────────────────────────────────────────────────────────────

export async function getInvoices(userId: number, opts?: {
  status?: string;
  category?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];
  const conditions: ReturnType<typeof eq>[] = [eq(invoices.userId, userId) as any];
  if (opts?.status) conditions.push(eq(invoices.status, opts.status as any) as any);
  if (opts?.category) conditions.push(eq(invoices.category, opts.category as any) as any);
  if (opts?.from) conditions.push(gte(invoices.invoiceDate, opts.from) as any);
  if (opts?.to) conditions.push(lte(invoices.invoiceDate, opts.to) as any);

  return db.select().from(invoices)
    .where(and(...conditions))
    .orderBy(desc(invoices.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function getInvoiceById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.userId, userId))).limit(1);
  return rows[0] ?? null;
}

export async function createInvoice(data: typeof invoices.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(invoices).values(data);
  const id = (result as any)[0]?.insertId as number;
  return getInvoiceById(id, data.userId);
}

export async function updateInvoice(id: number, userId: number, data: Partial<typeof invoices.$inferInsert>) {
  const db = await getDb();
  if (!db) return null;
  await db.update(invoices).set(data).where(and(eq(invoices.id, id), eq(invoices.userId, userId)));
  return getInvoiceById(id, userId);
}

export async function deleteInvoice(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(invoices).where(and(eq(invoices.id, id), eq(invoices.userId, userId)));
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export async function getInvoiceStats(userId: number, year: number, month: number) {
  const db = await getDb();
  if (!db) return { monthRows: [], prevRows: { total: '0', count: 0 }, allRows: [] };

  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  const monthRows = await db.select({
    category: invoices.category,
    total: sql<string>`SUM(CAST(${invoices.totalAmount} AS DECIMAL(12,2)))`,
    count: sql<number>`COUNT(*)`,
  }).from(invoices)
    .where(and(
      eq(invoices.userId, userId),
      eq(invoices.status, 'completed'),
      sql`${invoices.invoiceDate} LIKE ${monthStr + '%'}`,
    ))
    .groupBy(invoices.category);

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonthStr = `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
  const prevRows = await db.select({
    total: sql<string>`SUM(CAST(${invoices.totalAmount} AS DECIMAL(12,2)))`,
    count: sql<number>`COUNT(*)`,
  }).from(invoices)
    .where(and(
      eq(invoices.userId, userId),
      eq(invoices.status, 'completed'),
      sql`${invoices.invoiceDate} LIKE ${prevMonthStr + '%'}`,
    ));

  const allRows = await db.select({
    status: invoices.status,
    count: sql<number>`COUNT(*)`,
  }).from(invoices)
    .where(eq(invoices.userId, userId))
    .groupBy(invoices.status);

  return { monthRows, prevRows: prevRows[0] ?? { total: '0', count: 0 }, allRows };
}

export async function getMonthlyTrend(userId: number, months: number = 6) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    month: sql<string>`DATE_FORMAT(STR_TO_DATE(${invoices.invoiceDate}, '%Y-%m-%d'), '%Y-%m')`,
    total: sql<string>`SUM(CAST(${invoices.totalAmount} AS DECIMAL(12,2)))`,
    count: sql<number>`COUNT(*)`,
  }).from(invoices)
    .where(and(
      eq(invoices.userId, userId),
      eq(invoices.status, 'completed'),
      sql`${invoices.invoiceDate} >= DATE_FORMAT(DATE_SUB(NOW(), INTERVAL ${months} MONTH), '%Y-%m-01')`,
    ))
    .groupBy(sql`DATE_FORMAT(STR_TO_DATE(${invoices.invoiceDate}, '%Y-%m-%d'), '%Y-%m')`)
    .orderBy(sql`DATE_FORMAT(STR_TO_DATE(${invoices.invoiceDate}, '%Y-%m-%d'), '%Y-%m')`);
  return rows;
}
