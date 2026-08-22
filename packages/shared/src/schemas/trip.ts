import { z } from "zod";

export const visibilityEnum = z.enum(["private", "public"]);

export const createTripSchema = z
  .object({
    name: z.string().min(1, "Trip name is required.").max(120),
    description: z.string().max(2000).nullable().optional(),
    startDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    endDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    coverImageUrl: z
      .string()
      .url("Enter a valid image URL.")
      .nullable()
      .optional(),
    visibility: visibilityEnum.default("private"),
  })
  .refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
    message: "Start date must be on or before end date.",
    path: ["endDate"],
  });

export const updateTripSchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    description: z.string().max(2000).nullable().optional(),
    startDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .optional(),
    endDate: z
      .string()
      .datetime()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .optional(),
    coverImageUrl: z
      .string()
      .url("Enter a valid image URL.")
      .nullable()
      .optional(),
    visibility: visibilityEnum.optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    {
      message: "Start date must be on or before end date.",
      path: ["endDate"],
    },
  );

export const tripListQuerySchema = z.object({
  search: z.string().optional(),
  visibility: visibilityEnum.optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const tripResponseSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  startDate: z.date().or(z.string()),
  endDate: z.date().or(z.string()),
  coverImageUrl: z.string().nullable(),
  visibility: visibilityEnum,
  shareSlug: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
  _count: z
    .object({
      stops: z.number(),
      plannedItems: z.number(),
      expenses: z.number(),
    })
    .optional(),
});

export type VisibilityType = z.infer<typeof visibilityEnum>;
export type CreateTripInput = z.infer<typeof createTripSchema>;
export type UpdateTripInput = z.infer<typeof updateTripSchema>;
export type TripListQuery = z.infer<typeof tripListQuerySchema>;
export type TripResponse = z.infer<typeof tripResponseSchema>;
