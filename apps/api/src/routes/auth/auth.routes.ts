import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";

import { selectUsersSchema } from "@/db/schema";

// Request/Response schemas
const loginRequestSchema = z.object({
  code: z.string().min(1).describe("WeChat login code from wx.login()"),
  userInfo: z.object({
    name: z.string().min(1).max(100),
    age: z.number().int().min(18).max(100),
    gender: z.enum(["male", "female", "other"]),
    major: z.string().min(1).max(100),
    department: z.string().max(100).optional(),
    year: z.number().int().min(1).max(10).optional(),
    degreeLevel: z.enum(["undergraduate", "masters", "phd"]).optional(),
  }).optional().describe("User profile info (required for first-time login)"),
});

// Manually create public user schema (Zod v4 doesn't have pick/omit)
const userPublicSchema = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number(),
  gender: z.enum(["male", "female", "other"]),
  showMe: z.enum(["men", "women", "all"]),
  major: z.string(),
  department: z.string().nullable(),
  year: z.number().nullable(),
  degreeLevel: z.enum(["undergraduate", "masters", "phd"]).nullable(),
  bio: z.string(),
  interests: z.array(z.string()),
  photos: z.array(z.string()),
  profileComplete: z.boolean(),
  lastActive: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const authResponseSchema = z.object({
  token: z.string().describe("JWT authentication token"),
  user: userPublicSchema,
});

const logoutRequestSchema = z.object({
  token: z.string().min(1).describe("JWT token to invalidate"),
});

// Routes
export const login = createRoute({
  path: "/auth/wechat/login",
  method: "post",
  tags: ["Authentication"],
  summary: "Login with WeChat",
  description: "Authenticate user with WeChat mini program code. Creates new user if first login. In development, use codes starting with 'mock_' or 'test_' to bypass WeChat API.",
  request: {
    body: {
      content: {
        "application/json": {
          schema: loginRequestSchema,
          examples: {
            "new-user": {
              summary: "New User - First Login",
              description: "First time login requires userInfo to create the user profile",
              value: {
                code: "mock_new_user_001",
                userInfo: {
                  name: "王浩然",
                  age: 23,
                  gender: "male",
                  major: "电子工程",
                  department: "电子系",
                  year: 3,
                  degreeLevel: "undergraduate",
                },
              },
            },
            "existing-user": {
              summary: "Existing User - Returning Login",
              description: "Returning users only need to provide the code (use mock_user_123 for pre-created test user)",
              value: {
                code: "mock_user_123",
              },
            },
            "female-student": {
              summary: "New Female Student",
              description: "Create a female student profile",
              value: {
                code: "mock_female_001",
                userInfo: {
                  name: "李晓薇",
                  age: 21,
                  gender: "female",
                  major: "经济管理",
                  department: "经管学院",
                  year: 2,
                  degreeLevel: "undergraduate",
                },
              },
            },
            "phd-student": {
              summary: "PhD Student",
              description: "Create a PhD student profile",
              value: {
                code: "mock_phd_001",
                userInfo: {
                  name: "陈思琪",
                  age: 26,
                  gender: "female",
                  major: "物理系",
                  degreeLevel: "phd",
                },
              },
            },
          },
        },
      },
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      authResponseSchema,
      "Successfully authenticated",
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorSchema(loginRequestSchema),
      "Invalid request body or missing user info",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      createErrorSchema(loginRequestSchema),
      "WeChat authentication failed",
    ),
  },
});

export const logout = createRoute({
  path: "/auth/logout",
  method: "post",
  tags: ["Authentication"],
  summary: "Logout",
  description: "Invalidate the current session token",
  request: {
    body: {
      content: {
        "application/json": {
          schema: logoutRequestSchema,
          examples: {
            "logout": {
              summary: "Logout User",
              description: "Provide the JWT token from login to invalidate the session",
              value: {
                token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c3JfZXhhbXBsZSIsInNlc3Npb25JZCI6InNlc19leGFtcGxlIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDA2MDQ4MDB9.example",
              },
            },
          },
        },
      },
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Successfully logged out",
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorSchema(logoutRequestSchema),
      "Invalid request body",
    ),
  },
});

export const me = createRoute({
  path: "/auth/me",
  method: "get",
  tags: ["Authentication"],
  summary: "Get current user",
  description: "Get the currently authenticated user's profile",
  security: [{ bearerAuth: [] }],
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      userPublicSchema,
      "Current user profile",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export type LoginRoute = typeof login;
export type LogoutRoute = typeof logout;
export type MeRoute = typeof me;
