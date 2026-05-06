import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── Config do App ────────────────────────────────────────────
export const appConfig = sqliteTable("app_config", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").default(sql`(datetime('now'))`),
});

// ─── Player Sources ───────────────────────────────────────────
export const playerSources = sqliteTable("player_sources", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  emoji: text("emoji").notNull(),
  movieUrl: text("movie_url").notNull(),
  tvUrl: text("tv_url").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  priority: integer("priority").default(0),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});

// ─── Anúncios ─────────────────────────────────────────────────
export const ads = sqliteTable("ads", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type").notNull(), // banner | interstitial | rewarded
  provider: text("provider").notNull(), // admob | custom | none
  unitId: text("unit_id"),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  position: text("position"), // home_top | home_bottom | player_before | etc
  startDate: text("start_date"),
  endDate: text("end_date"),
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});

// ─── Conteúdo em Destaque ─────────────────────────────────────
export const featured = sqliteTable("featured", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  tmdbId: integer("tmdb_id").notNull(),
  mediaType: text("media_type").notNull(), // movie | tv
  title: text("title").notNull(),
  posterPath: text("poster_path"),
  backdropPath: text("backdrop_path"),
  section: text("section").notNull(), // hero | trending | editors_pick | etc
  priority: integer("priority").default(0),
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});

// ─── Usuários / Dispositivos ──────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id").primaryKey(), // device UUID
  platform: text("platform"), // android | ios
  appVersion: text("app_version"),
  banned: integer("banned", { mode: "boolean" }).default(false),
  banReason: text("ban_reason"),
  firstSeen: text("first_seen").default(sql`(datetime('now'))`),
  lastSeen: text("last_seen").default(sql`(datetime('now'))`),
  country: text("country"),
  totalSessions: integer("total_sessions").default(0),
});

// ─── Logs de Eventos ──────────────────────────────────────────
export const events = sqliteTable("events", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  deviceId: text("device_id"),
  type: text("type").notNull(), // app_open | play | search | error | source_fail
  payload: text("payload"), // JSON
  platform: text("platform"),
  appVersion: text("app_version"),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});

// ─── Notificações Push ─────────────────────────────────────────
export const notifications = sqliteTable("notifications", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  sent: integer("sent", { mode: "boolean" }).default(false),
  sentAt: text("sent_at"),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});

// ─── Admin Users ──────────────────────────────────────────────
export const adminUsers = sqliteTable("admin_users", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").default("admin"), // superadmin | admin | viewer
  lastLogin: text("last_login"),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});
