import { z } from "zod";

export const aiSuggestionRequestSchema = z.object({
  interests: z
    .array(z.string())
    .default(["sightseeing", "culture", "food & drink"]),
  pace: z.enum(["relaxed", "moderate", "fast"]).default("moderate"),
  budgetPreference: z.enum(["budget", "moderate", "luxury"]).optional(),
});

export const aiSuggestedActivityItemSchema = z.object({
  stopId: z.string(),
  cityName: z.string(),
  activityId: z.string(),
  activityName: z.string(),
  category: z.string(),
  date: z.string(),
  startTime: z.string().nullable(),
  estimatedCost: z.number(),
  durationMinutes: z.number().nullable(),
  reason: z.string().optional(),
  imageUrl: z.string().nullable(),
});

export const aiSuggestionResponseSchema = z.object({
  tripId: z.string(),
  tripName: z.string(),
  model: z.string(),
  suggestionsCount: z.number(),
  suggestions: z.array(aiSuggestedActivityItemSchema),
});

export type AiSuggestionRequest = z.infer<typeof aiSuggestionRequestSchema>;
export type AiSuggestedActivityItem = z.infer<
  typeof aiSuggestedActivityItemSchema
>;
export type AiSuggestionResponse = z.infer<typeof aiSuggestionResponseSchema>;
