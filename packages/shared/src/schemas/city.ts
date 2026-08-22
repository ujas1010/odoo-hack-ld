import { z } from "zod";

export const cityListQuerySchema = z.object({
  search: z.string().optional(),
  country: z.string().optional(),
  region: z.string().optional(),
  sortBy: z.enum(["popularity", "costIndex", "name"]).default("popularity"),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const cityResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  region: z.string().nullable(),
  costIndex: z.number().nullable(),
  popularity: z.number().nullable(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  _count: z
    .object({
      activities: z.number().optional(),
      stops: z.number().optional(),
    })
    .optional(),
});

export type CityListQuery = z.input<typeof cityListQuerySchema>;
export type CityListOutputQuery = z.output<typeof cityListQuerySchema>;
export type CityListInput = z.input<typeof cityListQuerySchema>;
export type CityResponse = z.infer<typeof cityResponseSchema>;
