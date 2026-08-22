import { apiClient } from "@/services/http/api-client";
import type {
  AuthUser,
  UpdateProfileInput,
  CityResponse,
} from "@template/shared";

export async function fetchProfile(): Promise<AuthUser> {
  const { data } = await apiClient.get("/auth/me");
  return data.data;
}

export async function updateProfile(
  payload: UpdateProfileInput,
): Promise<AuthUser> {
  const { data } = await apiClient.patch("/auth/profile", payload);
  return data.data;
}

export async function fetchSavedDestinations(): Promise<CityResponse[]> {
  const { data } = await apiClient.get("/auth/saved-destinations");
  return data.data ?? [];
}

export async function removeSavedDestination(cityId: string): Promise<void> {
  await apiClient.post(`/auth/saved-destinations/${cityId}`);
}
