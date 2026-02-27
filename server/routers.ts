import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import * as bcrypt from "bcryptjs";
import * as jose from "jose";
import { ENV } from "./_core/env";

// Admin/Supervisor guard
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin' && ctx.user.role !== 'supervisor') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin or supervisor access required' });
  }
  return next({ ctx });
});

const strictAdminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    // Admin/Supervisor login with email + password
    adminLogin: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string().min(6) }))
      .mutation(async ({ input, ctx }) => {
        const cred = await db.getAdminByEmail(input.email);
        if (!cred) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
        const valid = await bcrypt.compare(input.password, cred.passwordHash);
        if (!valid) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
        const user = await db.getUserById(cred.userId);
        if (!user) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'User not found' });
        // Create JWT session - must match Manus SDK format: { openId, appId, name }
        const secret = new TextEncoder().encode(ENV.cookieSecret);
        const token = await new jose.SignJWT({
          openId: user.openId,
          appId: ENV.appId || 'local',
          name: user.name || user.email || 'Admin',
        })
          .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
          .setExpirationTime('7d')
          .sign(secret);
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
        return { success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
      }),
    // Create first admin (seed)
    createAdmin: publicProcedure
      .input(z.object({ name: z.string(), email: z.string().email(), password: z.string().min(6), role: z.enum(['admin', 'supervisor']).default('admin') }))
      .mutation(async ({ input }) => {
        const existing = await db.getAdminByEmail(input.email);
        if (existing) throw new TRPCError({ code: 'CONFLICT', message: 'Email already exists' });
        const passwordHash = await bcrypt.hash(input.password, 12);
        const openId = `admin_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        await db.upsertUser({ openId, name: input.name, email: input.email, loginMethod: 'email', role: input.role });
        const user = await db.getUserByOpenId(openId);
        if (!user) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
        await db.createAdminCredential({ userId: user.id, email: input.email, passwordHash });
        return { success: true };
      }),
  }),

  // ===== EMPLOYEES =====
  employees: router({
    list: adminProcedure.query(() => db.getEmployees()),
    getById: adminProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getEmployeeById(input.id)),
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email().optional().or(z.literal('')).transform(v => v === '' ? undefined : v),
        phone: z.string().optional(),
        position: z.string().optional(),
        role: z.enum(['cashier', 'supervisor', 'waiter', 'chef', 'manager', 'other']).default('other'),
        salary: z.string().optional(),
        isActive: z.boolean().default(true),
      }))
      .mutation(({ input }) => db.createEmployee(input as any)),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        email: z.string().email().optional().or(z.literal('')).transform(v => v === '' ? undefined : v),
        phone: z.string().optional(),
        position: z.string().optional(),
        role: z.enum(['cashier', 'supervisor', 'waiter', 'chef', 'manager', 'other']).optional(),
        salary: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(({ input }) => { const { id, ...data } = input; return db.updateEmployee(id, data as any); }),
    delete: strictAdminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => db.deleteEmployee(input.id)),
    stats: adminProcedure.query(() => db.getEmployeeCountByRole()),
  }),

  // ===== CATEGORIES =====
  categories: router({
    list: publicProcedure.query(() => db.getCategories()),
    create: adminProcedure
      .input(z.object({ nameAr: z.string().min(1), nameEn: z.string().min(1) }))
      .mutation(({ input }) => db.createCategory(input)),
    update: adminProcedure
      .input(z.object({ id: z.number(), nameAr: z.string().optional(), nameEn: z.string().optional() }))
      .mutation(({ input }) => { const { id, ...data } = input; return db.updateCategory(id, data); }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => db.deleteCategory(input.id)),
  }),

  // ===== DISHES =====
  dishes: router({
    list: publicProcedure.input(z.object({ categoryId: z.number().optional().nullable().transform(v => v ?? undefined) })).query(({ input }) => db.getDishes(input.categoryId)),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getDishById(input.id)),
    create: adminProcedure
      .input(z.object({
        nameAr: z.string().min(1),
        nameEn: z.string().min(1),
        descriptionAr: z.string().optional(),
        descriptionEn: z.string().optional(),
        price: z.string(),
        imageUrl: z.string().optional(),
        categoryId: z.number().optional(),
        isAvailable: z.boolean().default(true),
        preparationTime: z.number().default(15),
      }))
      .mutation(({ input }) => db.createDish(input as any)),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nameAr: z.string().optional(),
        nameEn: z.string().optional(),
        descriptionAr: z.string().optional(),
        descriptionEn: z.string().optional(),
        price: z.string().optional(),
        imageUrl: z.string().optional(),
        categoryId: z.number().optional(),
        isAvailable: z.boolean().optional(),
        preparationTime: z.number().optional(),
      }))
      .mutation(({ input }) => { const { id, ...data } = input; return db.updateDish(id, data as any); }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => db.deleteDish(input.id)),
  }),

  // ===== TABLES =====
  tables: router({
    list: publicProcedure.query(() => db.getRestaurantTables()),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getTableById(input.id)),
    create: adminProcedure
      .input(z.object({
        tableNumber: z.number(),
        capacity: z.number().default(4),
        status: z.enum(['available', 'reserved', 'occupied']).default('available'),
        location: z.string().optional(),
      }))
      .mutation(({ input }) => db.createTable(input as any)),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        tableNumber: z.number().optional(),
        capacity: z.number().optional(),
        status: z.enum(['available', 'reserved', 'occupied']).optional(),
        location: z.string().optional(),
      }))
      .mutation(({ input }) => { const { id, ...data } = input; return db.updateTable(id, data as any); }),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => db.deleteTable(input.id)),
  }),

  // ===== RESERVATIONS =====
  reservations: router({
    list: adminProcedure.query(() => db.getReservations()),
    create: publicProcedure
      .input(z.object({
        tableId: z.number(),
        customerName: z.string().min(1),
        customerPhone: z.string().min(7),
        guestCount: z.number().min(1).default(1),
        reservationDate: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const reservationDate = new Date(input.reservationDate);
        return db.createReservation({ ...input, reservationDate, status: 'pending' });
      }),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number(), status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']) }))
      .mutation(({ input }) => db.updateReservation(input.id, { status: input.status })),
  }),

  // ===== ORDERS =====
  orders: router({
    list: adminProcedure.query(() => db.getOrders()),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getOrderById(input.id)),
    getItems: publicProcedure.input(z.object({ orderId: z.number() })).query(({ input }) => db.getOrderItems(input.orderId)),
    create: publicProcedure
      .input(z.object({
        tableId: z.number().optional(),
        customerName: z.string().optional(),
        customerPhone: z.string().min(7),
        paymentMethod: z.enum(['cash', 'visa']),
        notes: z.string().optional(),
        items: z.array(z.object({
          dishId: z.number(),
          quantity: z.number().min(1),
          notes: z.string().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        const { items, ...orderData } = input;
        // Calculate total
        let total = 0;
        const dishPrices: Record<number, string> = {};
        for (const item of items) {
          const dish = await db.getDishById(item.dishId);
          if (!dish) throw new TRPCError({ code: 'NOT_FOUND', message: `Dish ${item.dishId} not found` });
          dishPrices[item.dishId] = dish.price;
          total += parseFloat(dish.price) * item.quantity;
        }
        const orderId = await db.createOrder({ ...orderData, totalAmount: total.toFixed(2), status: 'pending', paymentStatus: 'pending' });
        for (const item of items) {
          const unitPrice = dishPrices[item.dishId];
          const subtotal = (parseFloat(unitPrice) * item.quantity).toFixed(2);
          await db.createOrderItem({ orderId, dishId: item.dishId, quantity: item.quantity, unitPrice, subtotal, notes: item.notes });
        }
        // Create invoice
        const invoiceNumber = `INV-${Date.now()}`;
        await db.createInvoice({
          orderId,
          invoiceNumber,
          customerName: orderData.customerName,
          customerPhone: orderData.customerPhone,
          subtotal: total.toFixed(2),
          tax: '0',
          discount: '0',
          totalAmount: total.toFixed(2),
          paymentMethod: orderData.paymentMethod,
          paymentStatus: orderData.paymentMethod === 'visa' ? 'paid' : 'pending',
          paidAt: orderData.paymentMethod === 'visa' ? new Date() : undefined,
        });
        if (orderData.paymentMethod === 'visa') {
          await db.updateOrder(orderId, { paymentStatus: 'paid', status: 'confirmed' });
        }
        return { orderId, invoiceNumber };
      }),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number(), status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']) }))
      .mutation(({ input }) => db.updateOrder(input.id, { status: input.status })),
  }),

  // ===== INVOICES =====
  invoices: router({
    list: adminProcedure.query(() => db.getInvoices()),
    getById: adminProcedure.input(z.object({ id: z.number() })).query(({ input }) => db.getInvoiceById(input.id)),
    markPaid: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.updateInvoice(input.id, { paymentStatus: 'paid', paidAt: new Date() })),
  }),

  // ===== DASHBOARD =====
  dashboard: router({
    stats: adminProcedure.query(() => db.getDashboardStats()),
  }),
});

export type AppRouter = typeof appRouter;
