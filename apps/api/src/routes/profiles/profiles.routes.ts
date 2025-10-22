import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";

// User public schema (same as auth)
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

// Update profile schema
const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  interests: z.array(z.string()).max(10).optional(),
  showMe: z.enum(["men", "women", "all"]).optional(),
  department: z.string().max(100).optional(),
  year: z.number().int().min(1).max(10).optional(),
  degreeLevel: z.enum(["undergraduate", "masters", "phd"]).optional(),
});

// Photo operations
const addPhotoSchema = z.object({
  url: z.string().url().describe("Photo URL (must be publicly accessible)"),
});

const removePhotoSchema = z.object({
  url: z.string().url().describe("Photo URL to remove"),
});

// Routes
export const getMe = createRoute({
  path: "/profiles/me",
  method: "get",
  tags: ["Profiles"],
  summary: "Get my profile",
  description: "Get the current user's complete profile",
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

export const updateMe = createRoute({
  path: "/profiles/me",
  method: "patch",
  tags: ["Profiles"],
  summary: "Update my profile",
  description: "Update the current user's profile information. Profile completion is automatically calculated.",
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: updateProfileSchema,
          examples: {
            "update-bio": {
              summary: "Update Bio",
              description: "Add or update user bio",
              value: {
                bio: "热爱编程，喜欢探索新技术。周末喜欢在清华园散步，偶尔打羽毛球。寻找志同道合的伙伴一起成长！",
              },
            },
            "update-interests": {
              summary: "Update Interests",
              description: "Set user interests (tags)",
              value: {
                interests: ["编程", "羽毛球", "阅读", "旅行", "美食"],
              },
            },
            "update-preferences": {
              summary: "Update Preferences",
              description: "Update show me preferences",
              value: {
                showMe: "women",
              },
            },
            "full-update": {
              summary: "Full Profile Update",
              description: "Update multiple fields at once",
              value: {
                name: "张伟",
                bio: "热爱编程，喜欢探索新技术。",
                interests: ["编程", "羽毛球", "阅读"],
                showMe: "all",
                department: "计算机系",
                year: 3,
              },
            },
          },
        },
      },
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      userPublicSchema,
      "Updated profile",
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorSchema(updateProfileSchema),
      "Invalid request body",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export const addPhoto = createRoute({
  path: "/profiles/me/photos",
  method: "post",
  tags: ["Profiles"],
  summary: "Add photo to profile",
  description: "Add a new photo URL to the user's profile. Maximum 6 photos allowed.",
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: addPhotoSchema,
          examples: {
            "add-photo": {
              summary: "Add Photo",
              description: "Add a new photo URL to profile",
              value: {
                url: "https://picsum.photos/seed/user123/400/600",
              },
            },
          },
        },
      },
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      userPublicSchema,
      "Profile with new photo added",
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorSchema(addPhotoSchema),
      "Invalid photo URL or maximum photos exceeded",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export const removePhoto = createRoute({
  path: "/profiles/me/photos",
  method: "delete",
  tags: ["Profiles"],
  summary: "Remove photo from profile",
  description: "Remove a photo URL from the user's profile",
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: removePhotoSchema,
          examples: {
            "remove-photo": {
              summary: "Remove Photo",
              description: "Remove an existing photo URL",
              value: {
                url: "https://picsum.photos/seed/user123/400/600",
              },
            },
          },
        },
      },
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      userPublicSchema,
      "Profile with photo removed",
    ),
    [HttpStatusCodes.BAD_REQUEST]: jsonContent(
      createErrorSchema(removePhotoSchema),
      "Invalid request or photo not found",
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      z.object({ success: z.boolean(), message: z.string() }),
      "Not authenticated",
    ),
  },
});

export type GetMeRoute = typeof getMe;
export type UpdateMeRoute = typeof updateMe;
export type AddPhotoRoute = typeof addPhoto;
export type RemovePhotoRoute = typeof removePhoto;
