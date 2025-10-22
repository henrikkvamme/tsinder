import { and, eq, ne, notInArray, or, sql } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { matches, swipes, users } from "@/db/schema";
import { generateId } from "@/lib/id";

import type { GetProfilesRoute, SwipeRoute } from "./discovery.routes";

export const getProfiles: AppRouteHandler<GetProfilesRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { limit = 20 } = c.req.valid("query");

  // Get all user IDs that current user has already swiped on
  const existingSwipes = await db.query.swipes.findMany({
    where: eq(swipes.userId, currentUser.id),
    columns: { targetUserId: true },
  });
  const swipedUserIds = existingSwipes.map(s => s.targetUserId);

  // Get all user IDs that current user has matched with
  const existingMatches = await db.query.matches.findMany({
    where: or(
      eq(matches.user1Id, currentUser.id),
      eq(matches.user2Id, currentUser.id),
    ),
  });
  const matchedUserIds = existingMatches.map((m) => {
    return m.user1Id === currentUser.id ? m.user2Id : m.user1Id;
  });

  // Combine excluded user IDs
  const excludedUserIds = [...new Set([...swipedUserIds, ...matchedUserIds, currentUser.id])];

  // Build gender filter based on current user's showMe preference
  let genderFilter;
  if (currentUser.showMe === "men") {
    genderFilter = eq(users.gender, "male");
  }
  else if (currentUser.showMe === "women") {
    genderFilter = eq(users.gender, "female");
  }
  else {
    // "all" - no gender filter needed for target users
    genderFilter = undefined;
  }

  // Build reverse gender filter - users whose showMe includes current user
  let reverseGenderFilter;
  if (currentUser.gender === "male") {
    // Current user is male - find users who want to see men or all
    reverseGenderFilter = or(
      eq(users.showMe, "men"),
      eq(users.showMe, "all"),
    );
  }
  else if (currentUser.gender === "female") {
    // Current user is female - find users who want to see women or all
    reverseGenderFilter = or(
      eq(users.showMe, "women"),
      eq(users.showMe, "all"),
    );
  }
  else {
    // Current user is "other" - only show to users who want to see "all"
    reverseGenderFilter = eq(users.showMe, "all");
  }

  // Build where conditions
  const whereConditions = [
    eq(users.profileComplete, true),
    ne(users.id, currentUser.id),
    reverseGenderFilter,
  ];

  // Add gender filter if specified
  if (genderFilter) {
    whereConditions.push(genderFilter);
  }

  // Add exclusion for already swiped/matched users
  if (excludedUserIds.length > 0) {
    whereConditions.push(notInArray(users.id, excludedUserIds));
  }

  // Query profiles with random ordering
  const profiles = await db.query.users.findMany({
    where: and(...whereConditions),
    limit,
    orderBy: sql`RANDOM()`,
  });

  // Omit sensitive fields from each profile
  const profilesResponse = profiles.map((user) => {
    const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = user;
    return userResponse;
  });

  return c.json(profilesResponse, HttpStatusCodes.OK);
};

export const swipe: AppRouteHandler<SwipeRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { targetUserId, action } = c.req.valid("json");

  // Validate: cannot swipe on yourself
  if (targetUserId === currentUser.id) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["targetUserId"],
            message: "Cannot swipe on yourself",
          }],
          name: "ValidationError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Validate: target user must exist
  const targetUser = await db.query.users.findFirst({
    where: eq(users.id, targetUserId),
  });

  if (!targetUser) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["targetUserId"],
            message: "Target user not found",
          }],
          name: "ValidationError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Validate: cannot swipe on same user twice
  const existingSwipe = await db.query.swipes.findFirst({
    where: and(
      eq(swipes.userId, currentUser.id),
      eq(swipes.targetUserId, targetUserId),
    ),
  });

  if (existingSwipe) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["targetUserId"],
            message: "You have already swiped on this user",
          }],
          name: "ValidationError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Create swipe record
  const swipeId = generateId("swp");
  const now = new Date();

  await db.insert(swipes).values({
    id: swipeId,
    userId: currentUser.id,
    targetUserId,
    action,
    createdAt: now,
  });

  // Fetch the created swipe
  const createdSwipe = await db.query.swipes.findFirst({
    where: eq(swipes.id, swipeId),
  });

  if (!createdSwipe) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["swipe"],
            message: "Failed to create swipe record",
          }],
          name: "DatabaseError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  let isMatch = false;
  let matchRecord = null;

  // If action is "like", check for mutual match
  if (action === "like") {
    // Check if target user has also liked current user
    const reciprocalSwipe = await db.query.swipes.findFirst({
      where: and(
        eq(swipes.userId, targetUserId),
        eq(swipes.targetUserId, currentUser.id),
        eq(swipes.action, "like"),
      ),
    });

    if (reciprocalSwipe) {
      // Mutual like - create match
      isMatch = true;

      // Ensure user1Id < user2Id for consistency (alphabetically)
      const [user1Id, user2Id] = [currentUser.id, targetUserId].sort();

      const matchId = generateId("mtc");

      await db.insert(matches).values({
        id: matchId,
        user1Id,
        user2Id,
        createdAt: now,
      });

      // Fetch the created match
      matchRecord = await db.query.matches.findFirst({
        where: eq(matches.id, matchId),
      });
    }
  }

  return c.json(
    {
      swipe: createdSwipe,
      isMatch,
      match: matchRecord ?? null,
    },
    HttpStatusCodes.OK,
  );
};
