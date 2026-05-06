import { Hono } from 'hono';
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { eq, desc, sql, and, gte } from "drizzle-orm";
import * as schema from "./database/schema";

type Bindings = { DB: D1Database };
const app = new Hono<{ Bindings: Bindings }>().basePath('api');

app.use(cors({ origin: "*" }));

// ─── Auth simples (token no header) ───────────────────────────
const ADMIN_TOKEN = "streamflix-admin-2024";
const auth = async (c: any, next: any) => {
  const token = c.req.header("x-admin-token");
  if (token !== ADMIN_TOKEN) return c.json({ error: "Unauthorized" }, 401);
  await next();
};

// ─── PING ─────────────────────────────────────────────────────
app.get('/ping', (c) => c.json({ ok: true }));

// ─── AUTH ─────────────────────────────────────────────────────
app.post('/auth/login', async (c) => {
  const { password } = await c.req.json();
  if (password === "streamflix2024") {
    return c.json({ token: ADMIN_TOKEN, ok: true });
  }
  return c.json({ error: "Senha incorreta" }, 401);
});

// ─── DASHBOARD STATS ──────────────────────────────────────────
app.get('/stats', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const week = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(schema.users);
  const [activeToday] = await db.select({ count: sql<number>`count(*)` }).from(schema.users)
    .where(gte(schema.users.lastSeen, today));
  const [activeWeek] = await db.select({ count: sql<number>`count(*)` }).from(schema.users)
    .where(gte(schema.users.lastSeen, week));
  const [totalEvents] = await db.select({ count: sql<number>`count(*)` }).from(schema.events);
  const [totalErrors] = await db.select({ count: sql<number>`count(*)` }).from(schema.events)
    .where(eq(schema.events.type, 'error'));
  const [totalPlays] = await db.select({ count: sql<number>`count(*)` }).from(schema.events)
    .where(eq(schema.events.type, 'play'));
  const [bannedUsers] = await db.select({ count: sql<number>`count(*)` }).from(schema.users)
    .where(eq(schema.users.banned, true));
  const [totalAds] = await db.select({ count: sql<number>`count(*)` }).from(schema.ads)
    .where(eq(schema.ads.enabled, true));

  const recentEvents = await db.select().from(schema.events).orderBy(desc(schema.events.createdAt)).limit(20);
  const topErrors = await db.select({
    payload: schema.events.payload,
    count: sql<number>`count(*)`,
  }).from(schema.events).where(eq(schema.events.type, 'error'))
    .groupBy(schema.events.payload).orderBy(desc(sql`count(*)`)).limit(10);

  return c.json({
    users: { total: totalUsers.count, today: activeToday.count, week: activeWeek.count, banned: bannedUsers.count },
    events: { total: totalEvents.count, errors: totalErrors.count, plays: totalPlays.count },
    ads: { active: totalAds.count },
    recentEvents,
    topErrors,
  });
});

// ─── APP CONFIG ───────────────────────────────────────────────
app.get('/config', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const configs = await db.select().from(schema.appConfig);
  return c.json(configs);
});

app.post('/config', auth, async (c) => {
  const { key, value } = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  await db.insert(schema.appConfig).values({ key, value })
    .onConflictDoUpdate({ target: schema.appConfig.key, set: { value, updatedAt: sql`(datetime('now'))` } });
  return c.json({ ok: true });
});

// ─── PLAYER SOURCES ───────────────────────────────────────────
app.get('/sources', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const sources = await db.select().from(schema.playerSources).orderBy(schema.playerSources.priority);
  return c.json(sources);
});

app.post('/sources', auth, async (c) => {
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  await db.insert(schema.playerSources).values(data)
    .onConflictDoUpdate({ target: schema.playerSources.id, set: { ...data } });
  return c.json({ ok: true });
});

app.patch('/sources/:id', auth, async (c) => {
  const id = c.req.param('id');
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  await db.update(schema.playerSources).set(data).where(eq(schema.playerSources.id, id));
  return c.json({ ok: true });
});

app.delete('/sources/:id', auth, async (c) => {
  const id = c.req.param('id');
  const db = drizzle(c.env.DB, { schema });
  await db.delete(schema.playerSources).where(eq(schema.playerSources.id, id));
  return c.json({ ok: true });
});

// ─── ANÚNCIOS ─────────────────────────────────────────────────
app.get('/ads', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const adsList = await db.select().from(schema.ads).orderBy(desc(schema.ads.createdAt));
  return c.json(adsList);
});

app.post('/ads', auth, async (c) => {
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  const result = await db.insert(schema.ads).values(data).returning();
  return c.json(result[0]);
});

app.patch('/ads/:id', auth, async (c) => {
  const id = parseInt(c.req.param('id'));
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  await db.update(schema.ads).set(data).where(eq(schema.ads.id, id));
  return c.json({ ok: true });
});

app.delete('/ads/:id', auth, async (c) => {
  const id = parseInt(c.req.param('id'));
  const db = drizzle(c.env.DB, { schema });
  await db.delete(schema.ads).where(eq(schema.ads.id, id));
  return c.json({ ok: true });
});

// ─── CONTEÚDO EM DESTAQUE ─────────────────────────────────────
app.get('/featured', async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const items = await db.select().from(schema.featured)
    .where(eq(schema.featured.enabled, true))
    .orderBy(desc(schema.featured.priority));
  return c.json(items);
});

app.get('/featured/all', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const items = await db.select().from(schema.featured).orderBy(desc(schema.featured.createdAt));
  return c.json(items);
});

app.post('/featured', auth, async (c) => {
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  const result = await db.insert(schema.featured).values(data).returning();
  return c.json(result[0]);
});

app.patch('/featured/:id', auth, async (c) => {
  const id = parseInt(c.req.param('id'));
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  await db.update(schema.featured).set(data).where(eq(schema.featured.id, id));
  return c.json({ ok: true });
});

app.delete('/featured/:id', auth, async (c) => {
  const id = parseInt(c.req.param('id'));
  const db = drizzle(c.env.DB, { schema });
  await db.delete(schema.featured).where(eq(schema.featured.id, id));
  return c.json({ ok: true });
});

// ─── USUÁRIOS ─────────────────────────────────────────────────
app.get('/users', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const page = parseInt(c.req.query('page') ?? '1');
  const limit = 50;
  const offset = (page - 1) * limit;
  const usersList = await db.select().from(schema.users).orderBy(desc(schema.users.lastSeen)).limit(limit).offset(offset);
  const [total] = await db.select({ count: sql<number>`count(*)` }).from(schema.users);
  return c.json({ users: usersList, total: total.count, page });
});

app.patch('/users/:id/ban', auth, async (c) => {
  const id = c.req.param('id');
  const { banned, banReason } = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  await db.update(schema.users).set({ banned, banReason }).where(eq(schema.users.id, id));
  return c.json({ ok: true });
});

app.delete('/users/:id', auth, async (c) => {
  const id = c.req.param('id');
  const db = drizzle(c.env.DB, { schema });
  await db.delete(schema.users).where(eq(schema.users.id, id));
  return c.json({ ok: true });
});

// ─── EVENTS / LOGS ────────────────────────────────────────────
app.get('/events', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const type = c.req.query('type');
  const page = parseInt(c.req.query('page') ?? '1');
  const limit = 50;
  const offset = (page - 1) * limit;

  const query = db.select().from(schema.events);
  const items = type
    ? await query.where(eq(schema.events.type, type)).orderBy(desc(schema.events.createdAt)).limit(limit).offset(offset)
    : await query.orderBy(desc(schema.events.createdAt)).limit(limit).offset(offset);

  return c.json(items);
});

// ─── TRACK (app manda eventos) ────────────────────────────────
app.post('/track', async (c) => {
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });

  await db.insert(schema.events).values({
    deviceId: data.deviceId,
    type: data.type,
    payload: JSON.stringify(data.payload ?? {}),
    platform: data.platform,
    appVersion: data.appVersion,
  });

  if (data.deviceId) {
    await db.insert(schema.users).values({
      id: data.deviceId,
      platform: data.platform,
      appVersion: data.appVersion,
      lastSeen: sql`(datetime('now'))`,
      totalSessions: 1,
    }).onConflictDoUpdate({
      target: schema.users.id,
      set: {
        lastSeen: sql`(datetime('now'))`,
        appVersion: data.appVersion,
        totalSessions: sql`total_sessions + 1`,
      }
    });
  }

  return c.json({ ok: true });
});

// ─── NOTIFICAÇÕES ─────────────────────────────────────────────
app.get('/notifications', auth, async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const items = await db.select().from(schema.notifications).orderBy(desc(schema.notifications.createdAt));
  return c.json(items);
});

app.post('/notifications', auth, async (c) => {
  const data = await c.req.json();
  const db = drizzle(c.env.DB, { schema });
  const result = await db.insert(schema.notifications).values(data).returning();
  return c.json(result[0]);
});

export default app;
