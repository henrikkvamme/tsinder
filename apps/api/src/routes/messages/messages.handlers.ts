import { and, desc, eq, lt } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { matches, messages } from "@/db/schema";
import { generateId } from "@/lib/id";

import type { ListMessagesRoute, MarkMessagesAsReadRoute, SendMessageRoute } from "./messages.routes";

// Helper function to verify user is part of a match
async function verifyMatchAccess(matchId: string, userId: string) {
  const match = await db.query.matches.findFirst({
    where: eq(matches.id, matchId),
  });

  if (!match) {
    return { valid: false, match: null, error: "not_found" as const };
  }

  if (match.user1Id !== userId && match.user2Id !== userId) {
    return { valid: false, match: null, error: "forbidden" as const };
  }

  return { valid: true, match, error: null };
}

export const listMessages: AppRouteHandler<ListMessagesRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { matchId } = c.req.valid("param");
  const { limit = 50, before } = c.req.valid("query");

  // Verify user is part of this match
  const matchAccess = await verifyMatchAccess(matchId, currentUser.id);
  if (!matchAccess.valid) {
    if (matchAccess.error === "not_found") {
      return c.json(
        {
          success: false,
          message: "Match not found",
        },
        HttpStatusCodes.NOT_FOUND,
      );
    }
    return c.json(
      {
        success: false,
        message: "You are not part of this match",
      },
      HttpStatusCodes.FORBIDDEN,
    );
  }

  // Build query with cursor-based pagination
  const conditions = [eq(messages.matchId, matchId)];
  if (before) {
    // Get the createdAt timestamp of the cursor message
    const cursorMessage = await db.query.messages.findFirst({
      where: eq(messages.id, before),
      columns: { createdAt: true },
    });

    if (cursorMessage) {
      conditions.push(lt(messages.createdAt, cursorMessage.createdAt));
    }
  }

  // Fetch messages with sender info
  const messagesResult = await db.query.messages.findMany({
    where: and(...conditions),
    orderBy: desc(messages.createdAt),
    limit: limit + 1, // Fetch one extra to check if there are more
    with: {
      sender: true,
    },
  });

  // Check if there are more messages
  const hasMore = messagesResult.length > limit;
  const messagesToReturn = hasMore ? messagesResult.slice(0, limit) : messagesResult;
  const nextCursor = hasMore ? messagesToReturn[messagesToReturn.length - 1]?.id ?? null : null;

  return c.json(
    {
      messages: messagesToReturn.map(msg => ({
        id: msg.id,
        matchId: msg.matchId,
        senderId: msg.senderId,
        receiverId: msg.receiverId,
        content: msg.content,
        read: msg.read,
        createdAt: msg.createdAt,
        sender: {
          id: msg.sender.id as string,
          name: msg.sender.name as string,
        },
      })),
      hasMore,
      nextCursor,
    },
    HttpStatusCodes.OK,
  );
};

export const sendMessage: AppRouteHandler<SendMessageRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { matchId } = c.req.valid("param");
  const { content } = c.req.valid("json");

  // Verify user is part of this match
  const matchAccess = await verifyMatchAccess(matchId, currentUser.id);
  if (!matchAccess.valid) {
    if (matchAccess.error === "not_found") {
      return c.json(
        {
          success: false,
          message: "Match not found",
        },
        HttpStatusCodes.NOT_FOUND,
      );
    }
    return c.json(
      {
        success: false,
        message: "You are not part of this match",
      },
      HttpStatusCodes.FORBIDDEN,
    );
  }

  const match = matchAccess.match!;

  // Determine receiver (the other user in the match)
  const receiverId = match.user1Id === currentUser.id ? match.user2Id : match.user1Id;

  // Create the message
  const messageId = generateId();
  await db.insert(messages).values({
    id: messageId,
    matchId,
    senderId: currentUser.id,
    receiverId,
    content,
    read: false,
  });

  // Fetch the created message with sender info
  const createdMessage = await db.query.messages.findFirst({
    where: eq(messages.id, messageId),
    with: {
      sender: true,
    },
  });

  // This should never happen since we just created the message
  if (!createdMessage) {
    throw new Error("Failed to fetch created message");
  }

  return c.json(
    {
      id: createdMessage.id,
      matchId: createdMessage.matchId,
      senderId: createdMessage.senderId,
      receiverId: createdMessage.receiverId,
      content: createdMessage.content,
      read: createdMessage.read,
      createdAt: createdMessage.createdAt,
      sender: {
        id: createdMessage.sender.id as string,
        name: createdMessage.sender.name as string,
      },
    },
    HttpStatusCodes.CREATED,
  );
};

export const markMessagesAsRead: AppRouteHandler<MarkMessagesAsReadRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { matchId } = c.req.valid("param");

  // Verify user is part of this match
  const matchAccess = await verifyMatchAccess(matchId, currentUser.id);
  if (!matchAccess.valid) {
    if (matchAccess.error === "not_found") {
      return c.json(
        {
          success: false,
          message: "Match not found",
        },
        HttpStatusCodes.NOT_FOUND,
      );
    }
    return c.json(
      {
        success: false,
        message: "You are not part of this match",
      },
      HttpStatusCodes.FORBIDDEN,
    );
  }

  // Mark all unread messages as read where current user is the receiver
  const result = await db
    .update(messages)
    .set({ read: true })
    .where(
      and(
        eq(messages.matchId, matchId),
        eq(messages.receiverId, currentUser.id),
        eq(messages.read, false),
      ),
    );

  // Get count of messages marked as read
  // Drizzle returns different results based on DB driver, so we need to handle it
  const messagesMarked = typeof result === "object" && "changes" in result
    ? result.changes
    : 0;

  return c.json(
    {
      success: true,
      messagesMarked,
    },
    HttpStatusCodes.OK,
  );
};
