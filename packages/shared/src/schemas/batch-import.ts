import { z } from "zod";
import { plannedActivityResponseSchema } from "./planned-activity";

export const batchItineraryImportItemSchema = z.object({
  stopId: z.string().min(1, "Stop ID is required."),
  activityId: z.string().min(1, "Activity ID is required."),
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .nullable()
    .optional(),
  cost: z.number().min(0).optional(),
  notes: z.string().max(2000).nullable().optional(),
});

export const batchItineraryImportSchema = z.object({
  source: z.string().optional().default("manual"),
  items: z
    .array(batchItineraryImportItemSchema)
    .min(1, "At least one item must be provided for batch import."),
});

export const batchItineraryImportResponseSchema = z.object({
  importedCount: z.number(),
  items: z.array(plannedActivityResponseSchema),
  rejected: z.array(
    z.object({
      item: batchItineraryImportItemSchema,
      reason: z.string(),
    }),
  ),
});

export type BatchItineraryImportItem = z.infer<
  typeof batchItineraryImportItemSchema
>;
export type BatchItineraryImportInput = z.infer<
  typeof batchItineraryImportSchema
>;
export type BatchItineraryImportResponse = z.infer<
  typeof batchItineraryImportResponseSchema
>;
