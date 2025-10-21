import { z } from "zod";

/**
 * Common types and schemas that can be shared across apps
 */

// Example: Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
});

export type Pagination = z.infer<typeof paginationSchema>;

// Example: Common response wrapper
export const apiResponseSchema = <T extends z.ZodType>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema,
    message: z.string().optional(),
  });

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};
