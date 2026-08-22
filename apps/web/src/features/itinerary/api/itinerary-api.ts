import { apiClient } from "@/services/http/api-client";
import type {
  FullItineraryResponse,
  AddStopInput,
  UpdateStopInput,
  StopResponse,
  AddPlannedActivityInput,
  UpdatePlannedActivityInput,
  PlannedActivityResponse,
  CityResponse,
  ActivityResponse,
  AiSuggestedActivityItem,
} from "@template/shared";

export async function fetchFullItinerary(
  tripId: string,
): Promise<FullItineraryResponse> {
  const { data } = await apiClient.get(`/trips/${tripId}/full-itinerary`);
  return data.data;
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
  stops: { id: string; order: number }[],
): Promise<void> {
  await apiClient.patch(`/trips/${tripId}/stops/reorder`, {
    stops,
    items: stops,
  });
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

export async function searchCities(params?: {
  search?: string;
  country?: string;
  sortBy?: "popularity" | "costIndex" | "name";
}): Promise<CityResponse[]> {
  const { data } = await apiClient.get("/cities", { params });
  return data.data?.cities ?? data.data ?? [];
}

export async function searchActivities(params?: {
  cityId?: string;
  category?: string;
  search?: string;
}): Promise<ActivityResponse[]> {
  const { data } = await apiClient.get("/activities", { params });
  return data.data?.activities ?? data.data ?? [];
}

export async function fetchActivityCategories(): Promise<string[]> {
  const { data } = await apiClient.get("/activities/categories");
  return data.data ?? [];
}

export async function fetchAiSuggestions(
  tripId: string,
): Promise<AiSuggestedActivityItem[]> {
  const { data } = await apiClient.post(`/trips/${tripId}/ai-suggestions`);
  return data.data?.suggestions ?? [];
}
