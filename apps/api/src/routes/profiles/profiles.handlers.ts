import { eq } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { users } from "@/db/schema";

import type { AddPhotoRoute, GetMeRoute, RemovePhotoRoute, UpdateMeRoute } from "./profiles.routes";

// Calculate if profile is complete
function calculateProfileComplete(user: {
  name: string;
  bio: string;
  photos: string[];
  interests: string[];
}): boolean {
  return (
    user.name.length > 0
    && user.bio.length >= 20
    && user.photos.length >= 2
    && user.interests.length >= 3
  );
}

export const getMe: AppRouteHandler<GetMeRoute> = async (c) => {
  const user = c.var.user!;

  // Omit sensitive fields
  const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = user;

  return c.json(userResponse, HttpStatusCodes.OK);
};

export const updateMe: AppRouteHandler<UpdateMeRoute> = async (c) => {
  const currentUser = c.var.user!;
  const updates = c.req.valid("json");

  // Build update object with only provided fields - using any to bypass type checking
  const updateData: any = {
    updatedAt: new Date(),
  };

  if (updates?.name !== undefined) {
    updateData.name = updates.name;
  }
  if (updates?.bio !== undefined) {
    updateData.bio = updates.bio;
  }
  if (updates?.interests !== undefined) {
    updateData.interests = updates.interests;
  }
  if (updates?.showMe !== undefined) {
    updateData.showMe = updates.showMe;
  }
  if (updates?.department !== undefined) {
    updateData.department = updates.department;
  }
  if (updates?.year !== undefined) {
    updateData.year = updates.year;
  }
  if (updates?.degreeLevel !== undefined) {
    updateData.degreeLevel = updates.degreeLevel;
  }

  // Update user in database
  await db
    .update(users)
    .set(updateData)
    .where(eq(users.id, currentUser.id));

  // Fetch updated user
  const updatedUser = await db.query.users.findFirst({
    where: eq(users.id, currentUser.id),
  });

  if (!updatedUser) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["user"],
            message: "Failed to fetch updated user",
          }],
          name: "DatabaseError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Recalculate profile completion
  const profileComplete = calculateProfileComplete({
    name: updatedUser.name,
    bio: updatedUser.bio,
    photos: updatedUser.photos,
    interests: updatedUser.interests,
  });

  // Update profile completion if changed
  if (profileComplete !== updatedUser.profileComplete) {
    await db
      .update(users)
      .set({ profileComplete })
      .where(eq(users.id, currentUser.id));

    updatedUser.profileComplete = profileComplete;
  }

  // Omit sensitive fields
  const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = updatedUser;

  return c.json(userResponse, HttpStatusCodes.OK);
};

export const addPhoto: AppRouteHandler<AddPhotoRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { url } = c.req.valid("json");

  // Check if user already has maximum photos
  if (currentUser.photos.length >= 6) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["photos"],
            message: "Maximum 6 photos allowed",
          }],
          name: "ValidationError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Check if photo already exists
  if (currentUser.photos.includes(url)) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["url"],
            message: "Photo already exists in profile",
          }],
          name: "ValidationError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Add photo
  const newPhotos = [...currentUser.photos, url];

  await db
    .update(users)
    .set({
      photos: newPhotos,
      updatedAt: new Date(),
    })
    .where(eq(users.id, currentUser.id));

  // Fetch updated user
  const updatedUser = await db.query.users.findFirst({
    where: eq(users.id, currentUser.id),
  });

  if (!updatedUser) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["user"],
            message: "Failed to fetch updated user",
          }],
          name: "DatabaseError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Recalculate profile completion
  const profileComplete = calculateProfileComplete({
    name: updatedUser.name,
    bio: updatedUser.bio,
    photos: updatedUser.photos,
    interests: updatedUser.interests,
  });

  if (profileComplete !== updatedUser.profileComplete) {
    await db
      .update(users)
      .set({ profileComplete })
      .where(eq(users.id, currentUser.id));

    updatedUser.profileComplete = profileComplete;
  }

  // Omit sensitive fields
  const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = updatedUser;

  return c.json(userResponse, HttpStatusCodes.OK);
};

export const removePhoto: AppRouteHandler<RemovePhotoRoute> = async (c) => {
  const currentUser = c.var.user!;
  const { url } = c.req.valid("json");

  // Check if photo exists
  if (!currentUser.photos.includes(url)) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["url"],
            message: "Photo not found in profile",
          }],
          name: "ValidationError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Remove photo
  const newPhotos = currentUser.photos.filter(photo => photo !== url);

  await db
    .update(users)
    .set({
      photos: newPhotos,
      updatedAt: new Date(),
    })
    .where(eq(users.id, currentUser.id));

  // Fetch updated user
  const updatedUser = await db.query.users.findFirst({
    where: eq(users.id, currentUser.id),
  });

  if (!updatedUser) {
    return c.json(
      {
        success: false,
        error: {
          issues: [{
            code: "custom",
            path: ["user"],
            message: "Failed to fetch updated user",
          }],
          name: "DatabaseError",
        },
      },
      HttpStatusCodes.BAD_REQUEST,
    );
  }

  // Recalculate profile completion
  const profileComplete = calculateProfileComplete({
    name: updatedUser.name,
    bio: updatedUser.bio,
    photos: updatedUser.photos,
    interests: updatedUser.interests,
  });

  if (profileComplete !== updatedUser.profileComplete) {
    await db
      .update(users)
      .set({ profileComplete })
      .where(eq(users.id, currentUser.id));

    updatedUser.profileComplete = profileComplete;
  }

  // Omit sensitive fields
  const { wechatOpenid: _openid, wechatUnionid: _unionid, ...userResponse } = updatedUser;

  return c.json(userResponse, HttpStatusCodes.OK);
};
