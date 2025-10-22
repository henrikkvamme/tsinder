import { eq } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { sessions, users } from "@/db/schema";
import env from "@/env";
import { generateId } from "@/lib/id";
import { getTokenExpiration, signToken } from "@/lib/jwt";

import type { LoginRoute, LogoutRoute, MeRoute } from "./auth.routes";

interface WeChatCode2SessionResponse {
  openid?: string;
  session_key?: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

async function wechatCode2Session(code: string): Promise<WeChatCode2SessionResponse> {
  // Development mode: Accept mock codes for testing
  // Mock codes start with "mock_" or "test_"
  if (env.NODE_ENV === "development" && (code.startsWith("mock_") || code.startsWith("test_"))) {
    // Generate a deterministic openid from the code for testing
    const mockOpenid = `openid_${code}`;
    return {
      openid: mockOpenid,
      session_key: "mock_session_key_for_development_only",
      unionid: `unionid_${code}`,
    };
  }

  // Production mode: Call real WeChat API
  const url = new URL("https://api.weixin.qq.com/sns/jscode2session");
  url.searchParams.set("appid", env.WECHAT_APPID);
  url.searchParams.set("secret", env.WECHAT_SECRET);
  url.searchParams.set("js_code", code);
  url.searchParams.set("grant_type", "authorization_code");

  const response = await fetch(url.toString());
  const data = await response.json() as WeChatCode2SessionResponse;

  return data;
}

export const login: AppRouteHandler<LoginRoute> = async (c) => {
  const { code, userInfo } = c.req.valid("json");

  // Step 1: Exchange code for WeChat session
  const wechatSession = await wechatCode2Session(code);

  if (wechatSession.errcode || !wechatSession.openid || !wechatSession.session_key) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["code"],
            message: wechatSession.errmsg || "WeChat authentication failed",
          }],
          name: "WeChatAuthError",
        },
      },
      HttpStatusCodes.UNAUTHORIZED,
    );
  }

  const { openid, session_key, unionid } = wechatSession;

  // Step 2: Find or create user
  let user = await db.query.users.findFirst({
    where: eq(users.wechatOpenid, openid),
  });

  if (!user) {
    // New user - require userInfo
    if (!userInfo) {
      return c.json(
        {
          success: false,
          error: {
            issues: [{
              code: "custom",
              path: ["userInfo"],
              message: "User information required for first-time login",
            }],
            name: "ValidationError",
          },
        },
        HttpStatusCodes.BAD_REQUEST,
      );
    }

    // Create new user
    const userId = generateId("usr");
    await db.insert(users).values({
      id: userId,
      wechatOpenid: openid,
      wechatUnionid: unionid,
      name: userInfo.name,
      age: userInfo.age,
      gender: userInfo.gender,
      major: userInfo.major,
      department: userInfo.department,
      year: userInfo.year,
      degreeLevel: userInfo.degreeLevel,
    });

    // Fetch the created user
    const createdUser = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!createdUser) {
      return c.json(
        {
          success: false,
          error: {
            issues: [{
              code: "custom",
              path: ["user"],
              message: "Failed to create user",
            }],
            name: "DatabaseError",
          },
        },
        HttpStatusCodes.BAD_REQUEST,
      );
    }

    user = createdUser;
  }
  else {
    // Update last active
    await db
      .update(users)
      .set({ lastActive: new Date() })
      .where(eq(users.id, user.id));
  }

  // Step 3: Create session
  const sessionId = generateId("ses");
  const token = signToken({ userId: user.id, sessionId });
  const expiresAt = getTokenExpiration();

  await db.insert(sessions).values({
    id: sessionId,
    userId: user.id,
    token,
    wechatSessionKey: session_key,
    expiresAt,
  });

  // Step 4: Return auth response (omit sensitive fields)
  const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = user;

  return c.json({
    token,
    user: userResponse,
  }, HttpStatusCodes.OK);
};

export const logout: AppRouteHandler<LogoutRoute> = async (c) => {
  const { token } = c.req.valid("json");

  // Delete session by token
  await db.delete(sessions).where(eq(sessions.token, token));

  return c.json({ success: true, message: "Successfully logged out" }, HttpStatusCodes.OK);
};

export const me: AppRouteHandler<MeRoute> = async (c) => {
  // User is set by auth middleware (guaranteed to exist here)
  const user = c.var.user!;

  // Omit sensitive fields
  const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = user;

  return c.json(userResponse, HttpStatusCodes.OK);
};
