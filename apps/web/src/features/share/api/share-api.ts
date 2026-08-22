import { apiClient } from "@/services/http/api-client";
import type {
  PublicTripResponse,
  GenerateShareLinkResponse,
  TripResponse,
  DuplicateTripInput,
} from "@template/shared";

export async function fetchPublicTrip(
  slug: string,
): Promise<PublicTripResponse> {
  const { data } = await apiClient.get(`/share/${slug}`);
  return data.data;
}

export async function generateShareLink(
  tripId: string,
): Promise<GenerateShareLinkResponse> {
  const { data } = await apiClient.post(`/trips/${tripId}/share-link`);
  return data.data;
}

export async function revokeShareLink(tripId: string): Promise<void> {
  await apiClient.delete(`/trips/${tripId}/share-link`);
}

export async function duplicatePublicTrip(
  tripId: string,
  payload?: DuplicateTripInput,
): Promise<{ newTripId: string; trip: TripResponse }> {
  const { data } = await apiClient.post(`/trips/${tripId}/duplicate`, payload);
  return data.data;
}
