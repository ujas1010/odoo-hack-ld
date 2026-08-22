import { z } from "zod";

export const adminStatsResponseSchema = z.object({
  totalUsers: z.number(),
  totalTrips: z.number(),
  totalStops: z.number(),
  totalActivities: z.number(),
  totalExpenses: z.number(),
  totalExpensesAmount: z.number(),
  popularCities: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      country: z.string(),
      stopsCount: z.number(),
    }),
  ),
  recentTrips: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      ownerName: z.string(),
      startDate: z.date().or(z.string()),
      createdAt: z.date().or(z.string()),
    }),
  ),
});

export const adminUserItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  language: z.string(),
  createdAt: z.date().or(z.string()),
  tripsCount: z.number(),
});

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
});

export type AdminStatsResponse = z.infer<typeof adminStatsResponseSchema>;
export type AdminUserItem = z.infer<typeof adminUserItemSchema>;
export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>;
