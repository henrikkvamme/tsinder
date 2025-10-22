import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent } from "stoker/openapi/helpers";

// Path params schema for matchId
const matchIdParamsSchema = z.object({
  matchId: z.string().min(1).describe("Match ID"),
});

// Sender info schema (included with each message)
const senderInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
});

// Message schema (response)
const messageSchema = z.object({
  id: z.string(),
  matchId: z.string(),
  senderId: z.string(),
  receiverId: z.string(),
  content: z.string(),
  read: z.boolean(),
  createdAt: z.date(),
  sender: senderInfoSchema.describe("Information about the sender"),
});

// Query params for listing messages
const listMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50).optional().describe("Number of messages to return (default: 50, max: 100)"),
  before: z.string().optional().describe("Cursor for pagination - message ID to fetch messages before (older messages)"),
});

// List messages response
const listMessagesResponseSchema = z.object({
  messages: z.array(messageSchema).describe("Messages in reverse chronological order (newest first)"),
  hasMore: z.boolean().describe("Whether there are more messages to fetch"),
  nextCursor: z.string().nullable().describe("Cursor to use for next page (use as 'before' param), null if no more messages"),
});

// Create message request body
const createMessageBodySchema = z.object({
  content: z.string().min(1).max(1000).describe("Message content (1-1000 characters)"),
});

// Mark as read response
const markAsReadResponseSchema = z.object({
  success: z.boolean(),
  messagesMarked: z.number().describe("Number of messages marked as read"),
});

// Routes
export const listMessages = createRoute({
  path: "/matches/{matchId}/messages",
  method: "get",
  tags: ["Messages"],
  summary: "Get conversation history",
  description: "Get paginated message history for a match. Returns messages in reverse chronological order (newest first) with cursor-based pagination. Only accessible if the current user is part of the match.",
  security: [{ bearerAuth: [] }],
  request: {
    params: matchIdParamsSchema,
    query: listMessagesQuerySchema,
  },
  responses: {
    [HttpStatusCodes.OK]: {
      ...jsonContent(
        listMessagesResponseSchema,
        "List of messages with pagination",
      ),
      description: "Successfully retrieved messages",
    },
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

export const sendMessage = createRoute({
  path: "/matches/{matchId}/messages",
  method: "post",
  tags: ["Messages"],
  summary: "Send a message",
  description: "Send a new message in a match conversation. The message will be marked as unread for the receiver. Only accessible if the current user is part of the match.",
  security: [{ bearerAuth: [] }],
  request: {
    params: matchIdParamsSchema,
    body: jsonContent(createMessageBodySchema, "Message to send"),
  },
  responses: {
    [HttpStatusCodes.CREATED]: {
      ...jsonContent(
        messageSchema,
        "Message created successfully",
      ),
      description: "Message sent successfully",
    },
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Invalid request body",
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

export const markMessagesAsRead = createRoute({
  path: "/matches/{matchId}/messages/read",
  method: "patch",
  tags: ["Messages"],
  summary: "Mark messages as read",
  description: "Mark all unread messages in a match as read (where current user is the receiver). Returns the count of messages marked as read. Only accessible if the current user is part of the match.",
  security: [{ bearerAuth: [] }],
  request: {
    params: matchIdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: {
      ...jsonContent(
        markAsReadResponseSchema,
        "Messages marked as read",
      ),
      description: "Successfully marked messages as read",
    },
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

export type ListMessagesRoute = typeof listMessages;
export type SendMessageRoute = typeof sendMessage;
export type MarkMessagesAsReadRoute = typeof markMessagesAsRead;
