import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

import { toZodV4SchemaTyped } from "@/lib/zod-utils";

// ==================== USERS TABLE ====================
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  wechatOpenid: text("wechat_openid").notNull().unique(),
  wechatUnionid: text("wechat_unionid").unique(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender", { enum: ["male", "female", "other"] }).notNull(),
  showMe: text("show_me", { enum: ["men", "women", "all"] }).notNull().default("all"),
  major: text("major").notNull(),
  department: text("department"),
  year: integer("year"), // Year of study
  degreeLevel: text("degree_level", { enum: ["undergraduate", "masters", "phd"] }),
  bio: text("bio").notNull().default(""),
  interests: text("interests", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  photos: text("photos", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  profileComplete: integer("profile_complete", { mode: "boolean" }).notNull().default(false),
  lastActive: integer("last_active", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
}, table => ({
  openidIdx: index("users_openid_idx").on(table.wechatOpenid),
  unionidIdx: index("users_unionid_idx").on(table.wechatUnionid),
}));

export const selectUsersSchema = toZodV4SchemaTyped(createSelectSchema(users));
export const insertUsersSchema = toZodV4SchemaTyped(
  createInsertSchema(users, {
    name: field => field.min(1).max(100),
    age: field => field.min(18).max(100),
    bio: field => field.max(500),
    interests: () => z.array(z.string()).max(10),
    photos: () => z.array(z.string().url()).max(6),
  }).omit({
    id: true,
    profileComplete: true,
    lastActive: true,
    createdAt: true,
    updatedAt: true,
  }),
);

// @ts-expect-error partial exists on zod v4 type
export const patchUsersSchema = insertUsersSchema.partial();

// ==================== SESSIONS TABLE ====================
export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  wechatSessionKey: text("wechat_session_key").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
}, table => ({
  tokenIdx: index("sessions_token_idx").on(table.token),
  userIdIdx: index("sessions_user_id_idx").on(table.userId),
}));

export const selectSessionsSchema = toZodV4SchemaTyped(createSelectSchema(sessions));

// ==================== SWIPES TABLE ====================
export const swipes = sqliteTable("swipes", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  targetUserId: text("target_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  action: text("action", { enum: ["like", "pass", "superlike"] }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
}, table => ({
  uniqueSwipe: unique("unique_swipe").on(table.userId, table.targetUserId),
  userIdIdx: index("swipes_user_id_idx").on(table.userId),
  targetUserIdIdx: index("swipes_target_user_id_idx").on(table.targetUserId),
  actionIdx: index("swipes_action_idx").on(table.action),
}));

export const selectSwipesSchema = toZodV4SchemaTyped(createSelectSchema(swipes));
export const insertSwipesSchema = toZodV4SchemaTyped(
  createInsertSchema(swipes).omit({
    id: true,
    createdAt: true,
  }),
);

// ==================== MATCHES TABLE ====================
export const matches = sqliteTable("matches", {
  id: text("id").primaryKey(),
  user1Id: text("user1_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  user2Id: text("user2_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
}, table => ({
  uniqueMatch: unique("unique_match").on(table.user1Id, table.user2Id),
  user1IdIdx: index("matches_user1_id_idx").on(table.user1Id),
  user2IdIdx: index("matches_user2_id_idx").on(table.user2Id),
}));

export const selectMatchesSchema = toZodV4SchemaTyped(createSelectSchema(matches));
export const insertMatchesSchema = toZodV4SchemaTyped(
  createInsertSchema(matches).omit({
    id: true,
    createdAt: true,
  }),
);

// ==================== MESSAGES TABLE ====================
export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  matchId: text("match_id")
    .notNull()
    .references(() => matches.id, { onDelete: "cascade" }),
  senderId: text("sender_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  receiverId: text("receiver_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
}, table => ({
  matchIdIdx: index("messages_match_id_idx").on(table.matchId),
  senderIdIdx: index("messages_sender_id_idx").on(table.senderId),
  receiverIdIdx: index("messages_receiver_id_idx").on(table.receiverId),
  readIdx: index("messages_read_idx").on(table.read),
  createdAtIdx: index("messages_created_at_idx").on(table.createdAt),
}));

export const selectMessagesSchema = toZodV4SchemaTyped(createSelectSchema(messages));
export const insertMessagesSchema = toZodV4SchemaTyped(
  createInsertSchema(messages, {
    content: field => field.min(1).max(1000),
  }).omit({
    id: true,
    read: true,
    createdAt: true,
    updatedAt: true,
  }),
);
