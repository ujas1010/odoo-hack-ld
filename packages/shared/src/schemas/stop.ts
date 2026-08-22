import { z } from "zod";

export const addStopSchema = z
  .object({
    cityId: z.string().min(1, "City ID is required."),
    arrivalDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    departureDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    order: z.number().int().min(1).optional(),
  })
  .refine(
    (data) => new Date(data.arrivalDate) <= new Date(data.departureDate),
    {
      message: "Arrival date must be on or before departure date.",
      path: ["departureDate"],
    },
  );

export const updateStopSchema = z
  .object({
    cityId: z.string().min(1).optional(),
    arrivalDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .optional(),
    departureDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .optional(),
    order: z.number().int().min(1).optional(),
  })
  .refine(
    (data) => {
      if (data.arrivalDate && data.departureDate) {
        return new Date(data.arrivalDate) <= new Date(data.departureDate);
      }
      return true;
    },
    {
      message: "Arrival date must be on or before departure date.",
      path: ["departureDate"],
    },
  );

export const reorderStopItemSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().min(1),
});

export const reorderStopsSchema = z
  .object({
    stops: z.array(reorderStopItemSchema).optional(),
    items: z.array(reorderStopItemSchema).optional(),
  })
  .refine(
    (data) =>
      (data.stops && data.stops.length > 0) ||
      (data.items && data.items.length > 0),
    {
      message: "At least one stop must be provided for reordering.",
    },
  )
  .transform((data) => ({
    stops: data.stops ?? data.items ?? [],
    items: data.items ?? data.stops ?? [],
  }));

export const stopResponseSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  cityId: z.string(),
  arrivalDate: z.date().or(z.string()),
  departureDate: z.date().or(z.string()),
  order: z.number(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
  city: z
    .object({
      id: z.string(),
      name: z.string(),
      country: z.string(),
      region: z.string().nullable(),
      costIndex: z.number().nullable(),
      popularity: z.number().nullable(),
      description: z.string().nullable(),
      imageUrl: z.string().nullable(),
    })
    .optional(),
  _count: z
    .object({
      plannedItems: z.number(),
    })
    .optional(),
});

export type AddStopInput = z.infer<typeof addStopSchema>;
export type UpdateStopInput = z.infer<typeof updateStopSchema>;
export type ReorderStopsInput = z.infer<typeof reorderStopsSchema>;
export type StopResponse = z.infer<typeof stopResponseSchema>;
