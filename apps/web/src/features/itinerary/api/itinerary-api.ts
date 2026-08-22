import type {
  AddStopInput,
  UpdateStopInput,
  StopResponse,
  AddPlannedActivityInput,
  UpdatePlannedActivityInput,
  PlannedActivityResponse,
  FullItineraryResponse,
  AiSuggestedActivityItem,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

// ─── Hydrated Itinerary View ────────────────────────────────────────────────
export async function fetchFullItinerary(
  tripId: string,
): Promise<FullItineraryResponse> {
  const { data } = await apiClient.get(`/trips/${tripId}/full-itinerary`);
  return data.data;
}

// ─── Stops CRUD ─────────────────────────────────────────────────────────────
export async function fetchStops(tripId: string): Promise<StopResponse[]> {
  const { data } = await apiClient.get(`/trips/${tripId}/stops`);
  return data.data ?? [];
}

export async function addStop(
  tripId: string,
  payload: AddStopInput,
): Promise<StopResponse> {
  const { data } = await apiClient.post(`/trips/${tripId}/stops`, payload);
  return data.data;
}

export async function updateStop(
  tripId: string,
  stopId: string,
  payload: UpdateStopInput,
): Promise<StopResponse> {
  const { data } = await apiClient.patch(
    `/trips/${tripId}/stops/${stopId}`,
    payload,
  );
  return data.data;
}

export async function deleteStop(
  tripId: string,
  stopId: string,
): Promise<void> {
  await apiClient.delete(`/trips/${tripId}/stops/${stopId}`);
}

export async function reorderStops(
  tripId: string,
  items: { id: string; order: number }[],
): Promise<void> {
  await apiClient.patch(`/trips/${tripId}/stops/reorder`, {
    items,
    stops: items,
  });
}

// ─── Planned Activities CRUD ────────────────────────────────────────────────
export async function listPlannedActivities(
  tripId: string,
  stopId: string,
): Promise<PlannedActivityResponse[]> {
  const { data } = await apiClient.get(
    `/trips/${tripId}/stops/${stopId}/activities`,
  );
  return data.data ?? [];
}

export async function addPlannedActivity(
  tripId: string,
  stopId: string,
  payload: AddPlannedActivityInput,
): Promise<PlannedActivityResponse> {
  const { data } = await apiClient.post(
    `/trips/${tripId}/stops/${stopId}/activities`,
    payload,
  );
  return data.data;
}

export async function updatePlannedActivity(
  tripId: string,
  stopId: string,
  plannedActivityId: string,
  payload: UpdatePlannedActivityInput,
): Promise<PlannedActivityResponse> {
  const { data } = await apiClient.patch(
    `/trips/${tripId}/stops/${stopId}/activities/${plannedActivityId}`,
    payload,
  );
  return data.data;
}

export async function deletePlannedActivity(
  tripId: string,
  stopId: string,
  plannedActivityId: string,
): Promise<void> {
  await apiClient.delete(
    `/trips/${tripId}/stops/${stopId}/activities/${plannedActivityId}`,
  );
}

export async function reorderPlannedActivities(
  tripId: string,
  stopId: string,
  items: { id: string; order: number }[],
): Promise<void> {
  await apiClient.patch(`/trips/${tripId}/stops/${stopId}/activities/reorder`, {
    items,
  });
}

// ─── AI Suggestions Generator ───────────────────────────────────────────────
export async function generateAiSuggestions(
  tripId: string,
  payload?: { interests?: string[]; pace?: "relaxed" | "moderate" | "packed" },
): Promise<{ message: string; suggestions: AiSuggestedActivityItem[] }> {
  const { data } = await apiClient.post(
    `/trips/${tripId}/ai-suggestions`,
    payload ?? {},
  );
  return data.data;
}
