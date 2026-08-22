import { apiClient } from "@/services/http/api-client";
import type {
  BudgetSummary,
  ExpenseResponse,
  CreateExpenseInput,
  UpdateExpenseInput,
} from "@template/shared";

export async function fetchTripBudget(tripId: string): Promise<BudgetSummary> {
  const { data } = await apiClient.get(`/trips/${tripId}/budget`);
  return data.data;
}

export async function fetchExpenses(
  tripId: string,
): Promise<ExpenseResponse[]> {
  const { data } = await apiClient.get(`/trips/${tripId}/expenses`);
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.data?.expenses)) return data.data.expenses;
  if (Array.isArray(data)) return data;
  return [];
}

export async function createExpense(
  tripId: string,
  payload: CreateExpenseInput,
): Promise<ExpenseResponse> {
  const { data } = await apiClient.post(`/trips/${tripId}/expenses`, payload);
  return data.data;
}

export async function updateExpense(
  tripId: string,
  expenseId: string,
  payload: UpdateExpenseInput,
): Promise<ExpenseResponse> {
  const { data } = await apiClient.patch(
    `/trips/${tripId}/expenses/${expenseId}`,
    payload,
  );
  return data.data;
}

export async function deleteExpense(
  tripId: string,
  expenseId: string,
): Promise<void> {
  await apiClient.delete(`/trips/${tripId}/expenses/${expenseId}`);
}
