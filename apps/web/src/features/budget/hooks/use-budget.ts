import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchTripBudget,
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../api/budget-api";
import type { CreateExpenseInput, UpdateExpenseInput } from "@template/shared";
import toast from "react-hot-toast";

export function useTripBudget(tripId: string | undefined) {
  return useQuery({
    queryKey: ["budget", tripId],
    queryFn: () => fetchTripBudget(tripId!),
    enabled: Boolean(tripId),
  });
}

export function useExpenses(tripId: string | undefined) {
  return useQuery({
    queryKey: ["expenses", tripId],
    queryFn: () => fetchExpenses(tripId!),
    enabled: Boolean(tripId),
  });
}

export function useCreateExpense(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateExpenseInput) => createExpense(tripId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      queryClient.invalidateQueries({ queryKey: ["expenses", tripId] });
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      toast.success("Expense logged successfully!");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to log expense.";
      toast.error(msg);
    },
  });
}

export function useUpdateExpense(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      expenseId,
      payload,
    }: {
      expenseId: string;
      payload: UpdateExpenseInput;
    }) => updateExpense(tripId, expenseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      queryClient.invalidateQueries({ queryKey: ["expenses", tripId] });
      toast.success("Expense updated.");
    },
    onError: () => {
      toast.error("Failed to update expense.");
    },
  });
}

export function useDeleteExpense(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expenseId: string) => deleteExpense(tripId, expenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      queryClient.invalidateQueries({ queryKey: ["expenses", tripId] });
      toast.success("Expense removed.");
    },
    onError: () => {
      toast.error("Failed to delete expense.");
    },
  });
}
