import { z } from "zod";
import { budgetSummarySchema } from "./budget";
import { tripResponseSchema } from "./trip";

export const itineraryDayActivitySchema = z.object({
  id: z.string(),
  tripId: z.string(),
  stopId: z.string(),
  activityId: z.string(),
  date: z.string(),
  startTime: z.string().nullable(),
  order: z.number(),
  cost: z.number(),
  notes: z.string().nullable(),
  name: z.string(),
  category: z.string(),
  durationMinutes: z.number().nullable(),
  imageUrl: z.string().nullable(),
});

export const itineraryDayStopSchema = z.object({
  id: z.string(),
  cityId: z.string(),
  cityName: z.string(),
  country: z.string(),
  region: z.string().nullable(),
  costIndex: z.number().nullable(),
  arrivalDate: z.string(),
  departureDate: z.string(),
  order: z.number(),
});

export const itineraryDayScheduleSchema = z.object({
  date: z.string(),
  dayNumber: z.number(),
  formattedDate: z.string(),
  stop: itineraryDayStopSchema.nullable(),
  activities: z.array(itineraryDayActivitySchema),
  totalDayCost: z.number(),
  isFirstDayOfStop: z.boolean(),
  isLastDayOfStop: z.boolean(),
});

export const fullItineraryResponseSchema = z.object({
  trip: tripResponseSchema,
  durationDays: z.number(),
  stops: z.array(
    z.object({
      id: z.string(),
      tripId: z.string(),
      cityId: z.string(),
      arrivalDate: z.string(),
      departureDate: z.string(),
      order: z.number(),
      daysCount: z.number(),
      city: z.object({
        id: z.string(),
        name: z.string(),
        country: z.string(),
        region: z.string().nullable(),
        costIndex: z.number().nullable(),
        popularity: z.number().nullable(),
        description: z.string().nullable(),
        imageUrl: z.string().nullable(),
      }),
      activitiesCount: z.number(),
    }),
  ),
  days: z.array(itineraryDayScheduleSchema),
  budget: budgetSummarySchema,
  progress: z.object({
    totalStops: z.number(),
    totalActivities: z.number(),
    scheduledDays: z.number(),
  }),
});

export type ItineraryDayActivity = z.infer<typeof itineraryDayActivitySchema>;
export type ItineraryDayStop = z.infer<typeof itineraryDayStopSchema>;
export type ItineraryDaySchedule = z.infer<typeof itineraryDayScheduleSchema>;
export type FullItineraryResponse = z.infer<typeof fullItineraryResponseSchema>;
