import { z } from "zod";
import { cityResponseSchema } from "./city";

/**
 * Shape returned by GET /auth/saved-destinations — one row per bookmarked city,
 * with the full city projection nested under `city`.
 */
export const savedDestinationResponseSchema = z.object({
  id: z.string(),
  cityId: z.string(),
  savedAt: z.union([z.string(), z.date()]),
  city: cityResponseSchema,
});

/**
 * Shape returned by POST /auth/saved-destinations/:cityId (toggle).
 */
export const toggleSavedDestinationResponseSchema = z.object({
  isSaved: z.boolean(),
  message: z.string().optional(),
});

export type SavedDestinationResponse = z.infer<
  typeof savedDestinationResponseSchema
>;
export type ToggleSavedDestinationResponse = z.infer<
  typeof toggleSavedDestinationResponseSchema
>;
