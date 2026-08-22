import { z } from "zod";
import { expenseCategoryEnum } from "./expense";

export const aiActivityImportSchema = z.object({
  name: z.string().min(1, "Activity name is required."),
  category: z.string().default("sightseeing"),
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
  durationMinutes: z.number().int().positive().nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
});

export const aiStopImportSchema = z.object({
  cityName: z.string().min(1, "City name is required."),
  country: z.string().min(1, "Country name is required."),
  region: z.string().nullable().optional(),
  arrivalDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  departureDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  order: z.number().int().min(1).optional(),
  activities: z.array(aiActivityImportSchema).default([]),
});

export const aiExpenseImportSchema = z.object({
  category: expenseCategoryEnum,
  amount: z.number().positive(),
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .nullable()
    .optional(),
  note: z.string().max(1000).nullable().optional(),
});

export const aiItineraryImportSchema = z.object({
  name: z.string().min(1, "Trip name is required."),
  description: z.string().max(3000).nullable().optional(),
  startDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  endDate: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  coverImageUrl: z.string().url().nullable().optional(),
  stops: z.array(aiStopImportSchema).min(1, "At least one stop is required."),
  expenses: z.array(aiExpenseImportSchema).optional(),
});

export type AiActivityImportInput = z.infer<typeof aiActivityImportSchema>;
export type AiStopImportInput = z.infer<typeof aiStopImportSchema>;
export type AiExpenseImportInput = z.infer<typeof aiExpenseImportSchema>;
export type AiItineraryImportInput = z.infer<typeof aiItineraryImportSchema>;
