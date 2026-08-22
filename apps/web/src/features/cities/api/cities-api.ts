import {
  apiRoutes,
  type CityListInput,
  type CityResponse,
  type ActivityResponse,
  type SavedDestinationResponse,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export interface CityDetailResponse extends CityResponse {
  activities?: ActivityResponse[];
}

export async function fetchCities(
  params?: CityListInput,
): Promise<{ cities: CityResponse[]; total: number }> {
  const { data } = await apiClient.get(apiRoutes.cities.list.path, {
    params,
  });
  if (Array.isArray(data.data)) {
    return { cities: data.data, total: data.data.length };
  }
  const items: CityResponse[] =
    data.data?.items ?? data.data?.cities ?? (Array.isArray(data) ? data : []);
  const total: number =
    data.data?.pagination?.total ?? data.data?.total ?? items.length;
  return {
    cities: items,
    total,
  };
}

export async function fetchCityById(id: string): Promise<CityDetailResponse> {
  const { data } = await apiClient.get(`/cities/${id}`);
  return data.data;
}

/** Returns the list of saved cityIds — used for `.includes(city.id)` checks. */
export async function fetchSavedDestinations(): Promise<string[]> {
  const { data } = await apiClient.get(apiRoutes.auth.savedDestinations.path);
  const items: SavedDestinationResponse[] = Array.isArray(data.data)
    ? data.data
    : [];
  return items.map((item) => item.cityId);
}

export async function toggleSavedDestination(
  cityId: string,
): Promise<{ isSaved: boolean; cityId: string }> {
  const { data } = await apiClient.post(`/auth/saved-destinations/${cityId}`);
  return { isSaved: Boolean(data.data?.isSaved), cityId };
}
