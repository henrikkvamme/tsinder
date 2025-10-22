import type { MiddlewareHandler } from "hono";

import { eq } from "drizzle-orm";

import type { AppBindings } from "@/lib/types";

import db from "@/db";
import { sessions, users } from "@/db/schema";
import { verifyToken } from "@/lib/jwt";

export const authMiddleware: MiddlewareHandler<AppBindings> = async (c, next) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json(
      { success: false, message: "Missing or invalid authorization header" },
      401,
    );
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix
  const payload = verifyToken(token);

  if (!payload) {
    return c.json(
      { success: false, message: "Invalid or expired token" },
      401,
    );
  }

  // Verify session exists and hasn't expired
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, payload.sessionId),
  });

  if (!session || session.expiresAt < new Date()) {
    return c.json(
      { success: false, message: "Session expired or not found" },
      401,
    );
  }

  // Get user
  const user = await db.query.users.findFirst({
    where: eq(users.id, session.userId),
  });

  if (!user) {
    return c.json(
      { success: false, message: "User not found" },
      401,
    );
  }

  // Update last active timestamp
  await db
    .update(users)
    .set({ lastActive: new Date() })
    .where(eq(users.id, user.id));

  // Set user in context
  c.set("user", user);
  c.set("sessionId", session.id);

  await next();
};
