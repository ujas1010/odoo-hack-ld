import { z } from "zod";

export const activityCategoryEnum = z.enum([
  "sightseeing",
  "food & drink",
  "culture",
  "adventure",
  "nature",
  "entertainment",
  "other",
]);

export const activityListQuerySchema = z.object({
  cityId: z.string().optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const activityResponseSchema = z.object({
  id: z.string(),
  cityId: z.string(),
  name: z.string(),
  category: z.string(),
  estimatedCost: z.number().or(z.string()),
  durationMinutes: z.number().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  city: z
    .object({
      id: z.string(),
      name: z.string(),
      country: z.string(),
    })
    .optional(),
});

export type ActivityCategory = z.infer<typeof activityCategoryEnum>;
export type ActivityListQuery = z.input<typeof activityListQuerySchema>;
export type ActivityListOutputQuery = z.output<typeof activityListQuerySchema>;
export type ActivityListInput = z.input<typeof activityListQuerySchema>;
export type ActivityResponse = z.infer<typeof activityResponseSchema>;
