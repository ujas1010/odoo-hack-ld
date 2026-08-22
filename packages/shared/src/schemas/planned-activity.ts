import { z } from "zod";

export const addPlannedActivitySchema = z.object({
  activityId: z.string().min(1, "Activity ID is required."),
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  startTime: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):([0-5]\d)$/,
      "Start time must be in HH:MM 24h format (e.g. 14:30).",
    )
    .nullable()
    .optional(),
  order: z.number().int().min(1).optional(),
  cost: z.number().min(0, "Cost cannot be negative.").optional(),
  notes: z.string().max(2000).nullable().optional(),
});

export const updatePlannedActivitySchema = z.object({
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .optional(),
  startTime: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):([0-5]\d)$/,
      "Start time must be in HH:MM 24h format (e.g. 14:30).",
    )
    .nullable()
    .optional(),
  order: z.number().int().min(1).optional(),
  cost: z.number().min(0, "Cost cannot be negative.").optional(),
  notes: z.string().max(2000).nullable().optional(),
});

export const reorderPlannedActivitiesSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        order: z.number().int().min(1),
      }),
    )
    .min(1, "At least one item must be provided for reordering."),
});

export const plannedActivityResponseSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  stopId: z.string(),
  activityId: z.string(),
  date: z.date().or(z.string()),
  startTime: z.string().nullable(),
  order: z.number(),
  cost: z.number().or(z.string()),
  notes: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
  activity: z
    .object({
      id: z.string(),
      name: z.string(),
      category: z.string(),
      estimatedCost: z.number().or(z.string()),
      durationMinutes: z.number().nullable(),
      description: z.string().nullable(),
      imageUrl: z.string().nullable(),
    })
    .optional(),
});

export type AddPlannedActivityInput = z.infer<typeof addPlannedActivitySchema>;
export type UpdatePlannedActivityInput = z.infer<
  typeof updatePlannedActivitySchema
>;
export type ReorderPlannedActivitiesInput = z.infer<
  typeof reorderPlannedActivitiesSchema
>;
export type PlannedActivityResponse = z.infer<
  typeof plannedActivityResponseSchema
>;
