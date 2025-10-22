import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent } from "stoker/openapi/helpers";

// Custom params schema for string IDs (matches use string IDs, not numeric)
const matchIdParamsSchema = z.object({
  id: z.string().min(1).describe("Match ID"),
});

// User public schema (sanitized - no sensitive fields)
const userPublicSchema = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number(),
  gender: z.enum(["male", "female", "other"]),
  major: z.string(),
  department: z.string().nullable(),
  year: z.number().nullable(),
  degreeLevel: z.enum(["undergraduate", "masters", "phd"]).nullable(),
  bio: z.string(),
  interests: z.array(z.string()),
  photos: z.array(z.string()),
  lastActive: z.date(),
});

// Last message info schema
const lastMessageSchema = z.object({
  id: z.string(),
  senderId: z.string(),
  content: z.string(),
  createdAt: z.date(),
});

// Match list item schema (with last message info)
const matchListItemSchema = z.object({
  id: z.string(),
  user: userPublicSchema.describe("The other user in this match (not the current user)"),
  createdAt: z.date(),
  lastMessage: lastMessageSchema.nullable().describe("Most recent message in this conversation, null if no messages yet"),
});

// Full match detail schema
const matchDetailSchema = z.object({
  id: z.string(),
  user1: userPublicSchema,
  user2: userPublicSchema,
  createdAt: z.date(),
  lastMessage: lastMessageSchema.nullable().describe("Most recent message in this conversation, null if no messages yet"),
});

// Query params for listing matches
const listMatchesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20).optional().describe("Number of matches to return (default: 20, max: 100)"),
  offset: z.coerce.number().int().min(0).default(0).optional().describe("Number of matches to skip (default: 0)"),
});

// List response schema with pagination info
const listMatchesResponseSchema = z.object({
  matches: z.array(matchListItemSchema),
  total: z.number().describe("Total number of matches for this user"),
  limit: z.number(),
  offset: z.number(),
});

// Delete match response
const deleteMatchResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

// Routes
export const listMatches = createRoute({
  path: "/matches",
  method: "get",
  tags: ["Matches"],
  summary: "Get list of all matches",
  description: "Get paginated list of all matches for the current user. Includes the other user's profile and last message info. Ordered by most recent activity (either match creation or last message timestamp).",
  security: [{ bearerAuth: [] }],
  request: {
    query: listMatchesQuerySchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      listMatchesResponseSchema,
      "List of matches with pagination info",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export const getMatch = createRoute({
  path: "/matches/{id}",
  method: "get",
  tags: ["Matches"],
  summary: "Get a specific match",
  description: "Get full details of a specific match including both users' profiles and last message info. Only accessible if the current user is part of this match.",
  security: [{ bearerAuth: [] }],
  request: {
    params: matchIdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      matchDetailSchema,
      "Full match details",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "You are not part of this match",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Match not found",
    ),
  },
});

export const deleteMatch = createRoute({
  path: "/matches/{id}",
  method: "delete",
  tags: ["Matches"],
  summary: "Unmatch (delete match)",
  description: "Delete a match record and all associated messages. This action is permanent and cannot be undone. Only accessible if the current user is part of this match.",
  security: [{ bearerAuth: [] }],
  request: {
    params: matchIdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      deleteMatchResponseSchema,
      "Match deleted successfully",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
    [HttpStatusCodes.FORBIDDEN]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "You are not part of this match",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Match not found",
    ),
  },
});

export type ListMatchesRoute = typeof listMatches;
export type GetMatchRoute = typeof getMatch;
export type DeleteMatchRoute = typeof deleteMatch;
