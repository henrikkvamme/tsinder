import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";

// User public schema (same as profiles/auth)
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

// Query params for getting profiles
const getProfilesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20).optional().describe("Number of profiles to return (default: 20, max: 50)"),
});

// Swipe request schema
const swipeRequestSchema = z.object({
  targetUserId: z.string().min(1).describe("The user ID being swiped on"),
  action: z.enum(["like", "pass"]).describe("Swipe action: like or pass"),
});

// Swipe response schemas
const swipeRecordSchema = z.object({
  id: z.string(),
  userId: z.string(),
  targetUserId: z.string(),
  action: z.enum(["like", "pass", "superlike"]),
  createdAt: z.date(),
});

const matchRecordSchema = z.object({
  id: z.string(),
  user1Id: z.string(),
  user2Id: z.string(),
  createdAt: z.date(),
});

const swipeResponseSchema = z.object({
  swipe: swipeRecordSchema,
  isMatch: z.boolean().describe("Whether this swipe resulted in a mutual match"),
  match: matchRecordSchema.nullable().describe("Match record if isMatch is true, null otherwise"),
});

// Routes
export const getProfiles = createRoute({
  path: "/discovery/profiles",
  method: "get",
  tags: ["Discovery"],
  summary: "Get profiles to swipe on",
  description: "Get a list of user profiles filtered by preferences. Excludes profiles already swiped on, matched with, and users with incomplete profiles. Only returns profiles that match the current user's gender preferences and vice versa.",
  security: [{ bearerAuth: [] }],
  request: {
    query: getProfilesQuerySchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(userPublicSchema),
      "List of profiles to swipe on (randomly ordered)",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export const swipe = createRoute({
  path: "/discovery/swipe",
  method: "post",
  tags: ["Discovery"],
  summary: "Record a swipe action",
  description: "Record a swipe (like or pass) on another user. If the action is 'like' and the target user has also liked you, a match is automatically created.",
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: swipeRequestSchema,
          examples: {
            "like-user": {
              summary: "Like a User",
              description: "Swipe right (like) on a user. If they already liked you, creates a match.",
              value: {
                targetUserId: "usr_4f8c9d2e1a3b5c6d",
                action: "like",
              },
            },
            "pass-user": {
              summary: "Pass on a User",
              description: "Swipe left (pass) on a user. No match will be created.",
              value: {
                targetUserId: "usr_7a2b3c4d5e6f7g8h",
                action: "pass",
              },
            },
            "match-example": {
              summary: "Like That Creates a Match",
              description: "Example where both users like each other, creating a match",
              value: {
                targetUserId: "usr_1234567890abcdef",
                action: "like",
              },
            },
          },
        },
      },
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      swipeResponseSchema,
      "Swipe recorded successfully",
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorSchema(swipeRequestSchema),
      "Invalid request - cannot swipe on yourself, already swiped, or target user not found",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export type GetProfilesRoute = typeof getProfiles;
export type SwipeRoute = typeof swipe;
