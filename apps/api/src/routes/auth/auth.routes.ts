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
	description: "Authenticate user with WeChat mini program code. Creates new user if first login.",
	request: {
		body: jsonContentRequired(loginRequestSchema, "WeChat login credentials"),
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
		body: jsonContentRequired(logoutRequestSchema, "Logout request"),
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
