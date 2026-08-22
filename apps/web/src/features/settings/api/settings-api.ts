import { apiClient } from "@/services/http/api-client";
import type {
  AuthUser,
  ChangePasswordInput,
  UpdateProfileInput,
  SavedDestinationResponse,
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

export async function changePassword(
  payload: ChangePasswordInput,
): Promise<{ message: string }> {
  const { data } = await apiClient.post("/auth/change-password", payload);
  return data.data;
}

export async function deleteAccount(): Promise<{ message: string }> {
  const { data } = await apiClient.delete("/auth/me");
  return data.data;
}

export async function fetchSavedDestinations(): Promise<
  SavedDestinationResponse[]
> {
  const { data } = await apiClient.get("/auth/saved-destinations");
  return Array.isArray(data.data) ? data.data : [];
}

export async function removeSavedDestination(cityId: string): Promise<void> {
  await apiClient.post(`/auth/saved-destinations/${cityId}`);
}
