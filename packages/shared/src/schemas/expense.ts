import { z } from "zod";

export const expenseCategoryEnum = z.enum([
  "transport",
  "accommodation",
  "meals",
  "activities",
  "other",
]);

export const createExpenseSchema = z.object({
  category: expenseCategoryEnum,
  amount: z.number().positive("Expense amount must be greater than 0."),
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .nullable()
    .optional(),
  note: z.string().max(1000).nullable().optional(),
});

export const updateExpenseSchema = z.object({
  category: expenseCategoryEnum.optional(),
  amount: z
    .number()
    .positive("Expense amount must be greater than 0.")
    .optional(),
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .nullable()
    .optional(),
  note: z.string().max(1000).nullable().optional(),
});

export const expenseResponseSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  category: expenseCategoryEnum,
  amount: z.number().or(z.string()),
  date: z.date().or(z.string()).nullable(),
  note: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

export type ExpenseCategoryType = z.infer<typeof expenseCategoryEnum>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ExpenseResponse = z.infer<typeof expenseResponseSchema>;
