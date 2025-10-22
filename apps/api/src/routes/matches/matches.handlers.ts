import { desc, eq, or, sql } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import type { users } from "@/db/schema";
import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { matches, messages } from "@/db/schema";

import type { DeleteMatchRoute, GetMatchRoute, ListMatchesRoute } from "./matches.routes";

// Helper function to sanitize user data (remove sensitive fields)
function sanitizeUser(user: typeof users.$inferSelect): {
  id: string;
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  major: string;
  department: string | null;
  year: number | null;
  degreeLevel: "undergraduate" | "masters" | "phd" | null;
  bio: string;
  interests: string[];
  photos: string[];
  lastActive: Date;
} {
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    gender: user.gender,
    major: user.major,
    department: user.department,
    year: user.year,
    degreeLevel: user.degreeLevel,
    bio: user.bio,
    interests: user.interests,
    photos: user.photos,
    lastActive: user.lastActive,
  };
}

export const listMatches: AppRouteHandler<ListMatchesRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { limit = 20, offset = 0 } = c.req.valid("query");

  // Get total count of matches for this user
  const totalResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(matches)
    .where(
      or(
        eq(matches.user1Id, currentUser.id),
        eq(matches.user2Id, currentUser.id),
      ),
    );

  const total = totalResult[0]?.count ?? 0;

  // Get matches with full user info and last message
  // We need to join with users table and messages table
  const matchesResult = await db.query.matches.findMany({
    where: or(
      eq(matches.user1Id, currentUser.id),
      eq(matches.user2Id, currentUser.id),
    ),
    with: {
      user1: true,
      user2: true,
    },
    limit,
    offset,
    orderBy: desc(matches.createdAt),
  });

  // For each match, get the last message
  const matchesWithLastMessage = await Promise.all(
    matchesResult.map(async (match) => {
      // Determine which user is the "other" user
      const otherUser = match.user1Id === currentUser.id ? match.user2 : match.user1;

      // Get last message for this match
      const lastMessage = await db.query.messages.findFirst({
        where: eq(messages.matchId, match.id),
        orderBy: desc(messages.createdAt),
      });

      return {
        id: match.id,
        user: sanitizeUser(otherUser),
        createdAt: match.createdAt,
        lastMessage: lastMessage
          ? {
              id: lastMessage.id,
              senderId: lastMessage.senderId,
              content: lastMessage.content,
              createdAt: lastMessage.createdAt,
            }
          : null,
      };
    }),
  );

  // Sort by most recent activity (last message or match creation)
  matchesWithLastMessage.sort((a, b) => {
    const aTime = a.lastMessage?.createdAt ?? a.createdAt;
    const bTime = b.lastMessage?.createdAt ?? b.createdAt;
    return bTime.getTime() - aTime.getTime();
  });

  return c.json(
    {
      matches: matchesWithLastMessage,
      total,
      limit,
      offset,
    },
    HttpStatusCodes.OK,
  );
};

export const getMatch: AppRouteHandler<GetMatchRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { id } = c.req.valid("param");

  // Find the match
  const match = await db.query.matches.findFirst({
    where: eq(matches.id, id),
    with: {
      user1: true,
      user2: true,
    },
  });

  if (!match) {
    return c.json(
      {
        success: false,
        message: "Match not found",
      },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  // Validate that current user is part of this match
  if (match.user1Id !== currentUser.id && match.user2Id !== currentUser.id) {
    return c.json(
      {
        success: false,
        message: "You are not part of this match",
      },
      HttpStatusCodes.FORBIDDEN,
    );
  }

  // Get last message for this match
  const lastMessage = await db.query.messages.findFirst({
    where: eq(messages.matchId, match.id),
    orderBy: desc(messages.createdAt),
  });

  return c.json(
    {
      id: match.id,
      user1: sanitizeUser(match.user1),
      user2: sanitizeUser(match.user2),
      createdAt: match.createdAt,
      lastMessage: lastMessage
        ? {
            id: lastMessage.id,
            senderId: lastMessage.senderId,
            content: lastMessage.content,
            createdAt: lastMessage.createdAt,
          }
        : null,
    },
    HttpStatusCodes.OK,
  );
};

export const deleteMatch: AppRouteHandler<DeleteMatchRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { id } = c.req.valid("param");

  // Find the match
  const match = await db.query.matches.findFirst({
    where: eq(matches.id, id),
  });

  if (!match) {
    return c.json(
      {
        success: false,
        message: "Match not found",
      },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  // Validate that current user is part of this match
  if (match.user1Id !== currentUser.id && match.user2Id !== currentUser.id) {
    return c.json(
      {
        success: false,
        message: "You are not part of this match",
      },
      HttpStatusCodes.FORBIDDEN,
    );
  }

  // Delete the match (cascade will delete associated messages)
  await db.delete(matches).where(eq(matches.id, id));

  return c.json(
    {
      success: true,
      message: "Match deleted successfully",
    },
    HttpStatusCodes.OK,
  );
};
