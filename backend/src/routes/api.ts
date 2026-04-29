import { PaymentStatus, SyncStatus } from "@prisma/client";
import bcrypt from "bcrypt";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { authMiddleware } from "../middleware/auth";
import { logAudit } from "../services/auditService";
import { MikroTikClient } from "../services/mikrotikClient";
import { encryptSecret } from "../utils/crypto";
import { assertPublicRouterHostInProduction } from "../utils/routerHost";

const api = Router();

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 7, standardHeaders: true });

api.get("/health", (_req, res) => res.json({ status: "ok", service: "uhakika-backend" }));

api.post("/auth/register-first-admin", async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), name: z.string().min(2), password: z.string().min(8) })
      .parse(req.body);
    const count = await prisma.admin.count();
    if (count > 0) return res.status(400).json({ message: "First admin already exists." });
    const admin = await prisma.admin.create({
      data: {
        email: body.email,
        name: body.name,
        hashedPassword: await bcrypt.hash(body.password, 12)
      }
    });
    await logAudit({ action: "REGISTER_ADMIN", entity: "Admin", entityId: admin.id, success: true });
    return res.status(201).json({ id: admin.id, email: admin.email, name: admin.name });
  } catch (e) {
    next(e);
  }
});

api.post("/auth/login", loginLimiter, async (req, res, next) => {
  try {
    const body = z.object({ email: z.string().email(), password: z.string().min(8) }).parse(req.body);
    const admin = await prisma.admin.findUnique({ where: { email: body.email } });
    const isValid = admin && (await bcrypt.compare(body.password, admin.hashedPassword));
    await logAudit({
      adminId: admin?.id,
      action: "LOGIN_ATTEMPT",
      entity: "Admin",
      success: !!isValid,
      message: isValid ? "Login success" : "Login failed"
    });
    if (!isValid || !admin) return res.status(401).json({ message: "Invalid credentials" });
    await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
    const token = jwt.sign({ adminId: admin.id, email: admin.email }, env.JWT_SECRET, { expiresIn: "12h" });
    return res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } });
  } catch (e) {
    next(e);
  }
});

api.use(authMiddleware);

api.get("/auth/me", async (req, res) => res.json({ admin: req.admin }));

api.get("/dashboard", async (_req, res, next) => {
  try {
    const [totalUsers, activeUsers, incomeAggregate, routerCount, recentActivities] = await Promise.all([
      prisma.hotspotUser.count(),
      prisma.hotspotUser.count({ where: { enabled: true } }),
      prisma.payment.aggregate({ _sum: { amount: true }, where: { status: PaymentStatus.COMPLETED } }),
      prisma.router.count(),
      prisma.auditLog.findMany({ take: 10, orderBy: { createdAt: "desc" } })
    ]);
    return res.json({
      totalUsers,
      activeUsers,
      totalIncome: Number(incomeAggregate._sum.amount ?? 0),
      routerStatus: { totalRouters: routerCount },
      recentActivities
    });
  } catch (e) {
    next(e);
  }
});

api.post("/routers", async (req, res, next) => {
  try {
    const body = z
      .object({
        name: z.string().min(2),
        host: z.string().min(2),
        port: z.number().int().min(1).max(65535).default(443),
        username: z.string().min(1),
        password: z.string().min(1),
        useTLS: z.boolean().default(true)
      })
      .parse(req.body);
    assertPublicRouterHostInProduction(body.host);
    const router = await prisma.router.create({
      data: {
        name: body.name,
        host: body.host,
        port: body.port,
        username: body.username,
        encryptedPassword: encryptSecret(body.password),
        useTLS: body.useTLS
      }
    });
    await logAudit({ adminId: req.admin?.id, action: "CREATE_ROUTER", entity: "Router", entityId: router.id });
    return res.status(201).json(router);
  } catch (e) {
    next(e);
  }
});

api.get("/routers", async (_req, res, next) => {
  try {
    const routers = await prisma.router.findMany({ orderBy: { createdAt: "desc" } });
    return res.json(routers.map(({ encryptedPassword, ...r }) => r));
  } catch (e) {
    next(e);
  }
});

api.post("/routers/:id/test-connection", async (req, res, next) => {
  try {
    const router = await prisma.router.findUniqueOrThrow({ where: { id: req.params.id } });
    const client = new MikroTikClient(router);
    const resource = await client.get("/system/resource");
    await prisma.syncLog.create({
      data: { routerId: router.id, operation: "TEST_CONNECTION", status: SyncStatus.SUCCESS, message: "OK" }
    });
    return res.json({ ok: true, resource });
  } catch (e) {
    await prisma.syncLog.create({
      data: { routerId: req.params.id, operation: "TEST_CONNECTION", status: SyncStatus.FAILED, message: "Failed" }
    });
    next(e);
  }
});

api.post("/routers/:id/sync", async (req, res, next) => {
  try {
    const router = await prisma.router.findUniqueOrThrow({ where: { id: req.params.id } });
    const client = new MikroTikClient(router);
    const [resource, board] = await Promise.all([
      client.get("/system/resource"),
      client.get("/system/routerboard")
    ]);
    await prisma.router.update({
      where: { id: router.id },
      data: { lastStatus: "ONLINE", lastSyncedAt: new Date() }
    });
    await prisma.syncLog.create({
      data: { routerId: router.id, operation: "SYNC_ROUTER", status: SyncStatus.SUCCESS, message: "Synced" }
    });
    return res.json({ resource, board });
  } catch (e) {
    next(e);
  }
});

api.post("/hotspot-users", async (req, res, next) => {
  try {
    const body = z
      .object({
        routerId: z.string().min(1),
        username: z.string().min(2),
        password: z.string().min(1),
        packageId: z.string().optional(),
        profile: z.string().optional()
      })
      .parse(req.body);
    const router = await prisma.router.findUniqueOrThrow({ where: { id: body.routerId } });
    const client = new MikroTikClient(router);
    await client.post("/ip/hotspot/user", {
      name: body.username,
      password: body.password,
      profile: body.profile
    });
    const user = await prisma.hotspotUser.create({
      data: { routerId: body.routerId, username: body.username, packageId: body.packageId }
    });
    await logAudit({ adminId: req.admin?.id, action: "CREATE_HOTSPOT_USER", entity: "HotspotUser", entityId: user.id });
    res.status(201).json(user);
  } catch (e) {
    next(e);
  }
});

api.get("/hotspot-users", async (_req, res, next) => {
  try {
    res.json(await prisma.hotspotUser.findMany({ include: { package: true, router: true } }));
  } catch (e) {
    next(e);
  }
});

api.patch("/hotspot-users/:id/toggle", async (req, res, next) => {
  try {
    const user = await prisma.hotspotUser.findUniqueOrThrow({
      where: { id: req.params.id },
      include: { router: true }
    });
    const enabled = !user.enabled;
    const client = new MikroTikClient(user.router);
    await client.patch(`/ip/hotspot/user/${encodeURIComponent(user.username)}`, {
      disabled: enabled ? "false" : "true"
    });
    const updated = await prisma.hotspotUser.update({ where: { id: user.id }, data: { enabled } });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

api.delete("/hotspot-users/:id", async (req, res, next) => {
  try {
    const user = await prisma.hotspotUser.findUniqueOrThrow({
      where: { id: req.params.id },
      include: { router: true }
    });
    const client = new MikroTikClient(user.router);
    await client.delete(`/ip/hotspot/user/${encodeURIComponent(user.username)}`);
    await prisma.hotspotUser.delete({ where: { id: user.id } });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

api.get("/active-sessions", async (req, res, next) => {
  try {
    const routerId = z.string().parse(req.query.routerId);
    const router = await prisma.router.findUniqueOrThrow({ where: { id: routerId } });
    const client = new MikroTikClient(router);
    const sessions = await client.get("/ip/hotspot/active");
    res.json(sessions);
  } catch (e) {
    next(e);
  }
});

api.post("/active-sessions/disconnect", async (req, res, next) => {
  try {
    const body = z.object({ routerId: z.string(), sessionId: z.string() }).parse(req.body);
    const router = await prisma.router.findUniqueOrThrow({ where: { id: body.routerId } });
    const client = new MikroTikClient(router);
    await client.delete(`/ip/hotspot/active/${encodeURIComponent(body.sessionId)}`);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

api.post("/packages", async (req, res, next) => {
  try {
    const body = z
      .object({
        name: z.string().min(2),
        price: z.coerce.number().positive(),
        durationHours: z.coerce.number().int().positive(),
        bandwidthLimit: z.string().min(2),
        mikroTikProfile: z.string().optional()
      })
      .parse(req.body);
    const pkg = await prisma.package.create({ data: body });
    res.status(201).json(pkg);
  } catch (e) {
    next(e);
  }
});

api.get("/packages", async (_req, res, next) => {
  try {
    res.json(await prisma.package.findMany({ orderBy: { createdAt: "desc" } }));
  } catch (e) {
    next(e);
  }
});

api.get("/pools", async (req, res, next) => {
  try {
    const routerId = z.string().parse(req.query.routerId);
    const router = await prisma.router.findUniqueOrThrow({ where: { id: routerId } });
    const pools = await new MikroTikClient(router).get("/ip/pool");
    res.json(pools);
  } catch (e) {
    next(e);
  }
});

api.post("/payments", async (req, res, next) => {
  try {
    const body = z
      .object({
        customerName: z.string().min(2),
        phone: z.string().min(6),
        packageId: z.string().optional(),
        amount: z.coerce.number().positive(),
        status: z.nativeEnum(PaymentStatus).default(PaymentStatus.PENDING)
      })
      .parse(req.body);
    const payment = await prisma.payment.create({
      data: { ...body, recordedById: req.admin?.id }
    });
    res.status(201).json(payment);
  } catch (e) {
    next(e);
  }
});

api.get("/payments", async (_req, res, next) => {
  try {
    res.json(await prisma.payment.findMany({ include: { package: true }, orderBy: { createdAt: "desc" } }));
  } catch (e) {
    next(e);
  }
});

api.get("/reports", async (_req, res, next) => {
  try {
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [dailyIncome, monthlyIncome, packageSales, activeUsers] = await Promise.all([
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: PaymentStatus.COMPLETED, createdAt: { gte: dayStart } }
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: PaymentStatus.COMPLETED, createdAt: { gte: monthStart } }
      }),
      prisma.payment.groupBy({ by: ["packageId"], _count: true }),
      prisma.hotspotUser.count({ where: { enabled: true } })
    ]);
    res.json({
      dailyIncome: Number(dailyIncome._sum.amount ?? 0),
      monthlyIncome: Number(monthlyIncome._sum.amount ?? 0),
      packageSales,
      activeUsers
    });
  } catch (e) {
    next(e);
  }
});

api.get("/audit-logs", async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 20);
    const logs = await prisma.auditLog.findMany({
      include: { admin: { select: { id: true, email: true, name: true } } },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" }
    });
    res.json(logs);
  } catch (e) {
    next(e);
  }
});

export default api;
