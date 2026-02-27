import { eq, desc, and, sql, like, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users, InsertUser,
  adminCredentials,
  employees, InsertEmployee,
  categories, InsertCategory,
  dishes, InsertDish,
  restaurantTables, InsertRestaurantTable,
  reservations, InsertReservation,
  orders, InsertOrder,
  orderItems, InsertOrderItem,
  invoices, InsertInvoice,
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

// ===== USERS =====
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
      values[field] = normalized;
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

// ===== ADMIN CREDENTIALS =====
export async function getAdminByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(adminCredentials).where(eq(adminCredentials.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAdminCredential(data: { userId: number; email: string; passwordHash: string }) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(adminCredentials).values(data);
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===== EMPLOYEES =====
export async function getEmployees() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(employees).orderBy(desc(employees.createdAt));
}

export async function getEmployeeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(employees).where(eq(employees.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createEmployee(data: InsertEmployee) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(employees).values(data);
  return result;
}

export async function updateEmployee(id: number, data: Partial<InsertEmployee>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(employees).set(data).where(eq(employees.id, id));
}

export async function deleteEmployee(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(employees).where(eq(employees.id, id));
}

export async function getEmployeeCountByRole() {
  const db = await getDb();
  if (!db) return { cashier: 0, supervisor: 0, total: 0 };
  const result = await db.select({ role: employees.role, count: count() }).from(employees).where(eq(employees.isActive, true)).groupBy(employees.role);
  const counts: Record<string, number> = {};
  let total = 0;
  for (const row of result) { counts[row.role] = Number(row.count); total += Number(row.count); }
  return { cashier: counts['cashier'] || 0, supervisor: counts['supervisor'] || 0, total };
}

// ===== CATEGORIES =====
export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).orderBy(categories.nameEn);
}

export async function createCategory(data: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(categories).values(data);
}

export async function updateCategory(id: number, data: Partial<InsertCategory>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(categories).where(eq(categories.id, id));
}

// ===== DISHES =====
export async function getDishes(categoryId?: number) {
  const db = await getDb();
  if (!db) return [];
  if (categoryId) return db.select().from(dishes).where(eq(dishes.categoryId, categoryId)).orderBy(dishes.nameEn);
  return db.select().from(dishes).orderBy(dishes.nameEn);
}

export async function getDishById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(dishes).where(eq(dishes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createDish(data: InsertDish) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(dishes).values(data);
  return result;
}

export async function updateDish(id: number, data: Partial<InsertDish>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(dishes).set(data).where(eq(dishes.id, id));
}

export async function deleteDish(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(dishes).where(eq(dishes.id, id));
}

// ===== TABLES =====
export async function getRestaurantTables() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(restaurantTables).orderBy(restaurantTables.tableNumber);
}

export async function getTableById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(restaurantTables).where(eq(restaurantTables.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createTable(data: InsertRestaurantTable) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(restaurantTables).values(data);
}

export async function updateTable(id: number, data: Partial<InsertRestaurantTable>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(restaurantTables).set(data).where(eq(restaurantTables.id, id));
}

export async function deleteTable(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(restaurantTables).where(eq(restaurantTables.id, id));
}

// ===== RESERVATIONS =====
export async function getReservations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reservations).orderBy(desc(reservations.createdAt));
}

export async function createReservation(data: InsertReservation) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(reservations).values(data);
  return result;
}

export async function updateReservation(id: number, data: Partial<InsertReservation>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(reservations).set(data).where(eq(reservations.id, id));
}

// ===== ORDERS =====
export async function getOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(orders).values(data);
  return result[0].insertId as number;
}

export async function updateOrder(id: number, data: Partial<InsertOrder>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(orders).set(data).where(eq(orders.id, id));
}

// ===== ORDER ITEMS =====
export async function createOrderItem(data: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(orderItems).values(data);
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

// ===== INVOICES =====
export async function getInvoices() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(invoices).orderBy(desc(invoices.createdAt));
}

export async function getInvoiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createInvoice(data: InsertInvoice) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(invoices).values(data);
}

export async function updateInvoice(id: number, data: Partial<InsertInvoice>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(invoices).set(data).where(eq(invoices.id, id));
}

// ===== DASHBOARD STATS =====
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { employees: 0, dishes: 0, tables: 0, cashiers: 0, supervisors: 0, pendingOrders: 0, totalRevenue: 0 };
  const [empCount] = await db.select({ count: count() }).from(employees).where(eq(employees.isActive, true));
  const [dishCount] = await db.select({ count: count() }).from(dishes).where(eq(dishes.isAvailable, true));
  const [tableCount] = await db.select({ count: count() }).from(restaurantTables);
  const [cashierCount] = await db.select({ count: count() }).from(employees).where(and(eq(employees.role, 'cashier'), eq(employees.isActive, true)));
  const [supervisorCount] = await db.select({ count: count() }).from(employees).where(and(eq(employees.role, 'supervisor'), eq(employees.isActive, true)));
  const [pendingCount] = await db.select({ count: count() }).from(orders).where(eq(orders.status, 'pending'));
  const revenueResult = await db.select({ total: sql<string>`COALESCE(SUM(totalAmount), 0)` }).from(invoices).where(eq(invoices.paymentStatus, 'paid'));
  return {
    employees: Number(empCount?.count || 0),
    dishes: Number(dishCount?.count || 0),
    tables: Number(tableCount?.count || 0),
    cashiers: Number(cashierCount?.count || 0),
    supervisors: Number(supervisorCount?.count || 0),
    pendingOrders: Number(pendingCount?.count || 0),
    totalRevenue: parseFloat(revenueResult[0]?.total || '0'),
  };
}
