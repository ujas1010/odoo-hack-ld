import { z } from "zod";

export const metricCardSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  trend: z.string(),
  tone: z.enum(["primary", "secondary", "success", "warning"]),
});

export const dashboardRecentTripSchema = z.object({
  id: z.string(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  coverImageUrl: z.string().nullable().optional(),
  visibility: z.enum(["private", "public"]),
  stopsCount: z.number(),
  activitiesCount: z.number(),
});

export const dashboardPopularCitySchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  popularity: z.number().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
});

export const dashboardSummarySchema = z.object({
  title: z.string(),
  updatedAt: z.string(),
  metrics: z.array(metricCardSchema),
  stats: z.object({
    totalTrips: z.number(),
    upcomingTrips: z.number(),
    savedDestinationsCount: z.number(),
    totalBudget: z.number(),
  }),
  recentTrips: z.array(dashboardRecentTripSchema),
  popularDestinations: z.array(dashboardPopularCitySchema),
});

export type MetricCard = z.infer<typeof metricCardSchema>;
export type DashboardRecentTrip = z.infer<typeof dashboardRecentTripSchema>;
export type DashboardPopularCity = z.infer<typeof dashboardPopularCitySchema>;
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
