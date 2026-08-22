import { z } from "zod";
import { fullItineraryResponseSchema } from "./itinerary-view";

export const duplicateTripSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  startDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .optional(),
});

export const generateShareLinkResponseSchema = z.object({
  tripId: z.string(),
  shareSlug: z.string(),
  shareUrl: z.string(),
  visibility: z.string(),
});

export const publicTripResponseSchema = fullItineraryResponseSchema.extend({
  owner: z.object({
    name: z.string(),
    photoUrl: z.string().nullable(),
  }),
});

export type DuplicateTripInput = z.infer<typeof duplicateTripSchema>;
export type GenerateShareLinkResponse = z.infer<
  typeof generateShareLinkResponseSchema
>;
export type PublicTripResponse = z.infer<typeof publicTripResponseSchema>;
