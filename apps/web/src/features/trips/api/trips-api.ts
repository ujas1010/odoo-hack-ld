import {
  apiRoutes,
  type CreateTripInput,
  type UpdateTripInput,
  type TripResponse,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export async function fetchTrips(): Promise<TripResponse[]> {
  const { data } = await apiClient.get(apiRoutes.trips.list.path);
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.data?.items)) return data.data.items;
  if (Array.isArray(data.data?.trips)) return data.data.trips;
  if (Array.isArray(data)) return data;
  return [];
}

export async function fetchTripById(id: string): Promise<TripResponse> {
  const { data } = await apiClient.get(`/trips/${id}`);
  return data.data;
}

export async function createTrip(
  payload: CreateTripInput,
): Promise<TripResponse> {
  const { data } = await apiClient.post(apiRoutes.trips.create.path, payload);
  return data.data;
}

export async function updateTrip(
  id: string,
  payload: UpdateTripInput,
): Promise<TripResponse> {
  const { data } = await apiClient.patch(`/trips/${id}`, payload);
  return data.data;
}

export async function deleteTrip(id: string): Promise<void> {
  await apiClient.delete(`/trips/${id}`);
}

export async function copyTrip(
  id: string,
): Promise<{ newTripId: string; trip: TripResponse }> {
  const { data } = await apiClient.post(`/trips/${id}/duplicate`);
  return data.data;
}
