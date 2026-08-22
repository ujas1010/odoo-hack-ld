import {
  apiRoutes,
  type ActivityListQuery,
  type ActivityResponse,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export async function fetchActivities(
  params?: ActivityListQuery,
): Promise<{ activities: ActivityResponse[]; total: number }> {
  const { data } = await apiClient.get(apiRoutes.activities.list.path, {
    params,
  });
  if (Array.isArray(data.data)) {
    return { activities: data.data, total: data.data.length };
  }
  return {
    activities: data.data?.activities ?? [],
    total: data.data?.total ?? 0,
  };
}

export async function fetchActivityById(id: string): Promise<ActivityResponse> {
  const { data } = await apiClient.get(`/activities/${id}`);
  return data.data;
}

export async function fetchActivityCategories(): Promise<string[]> {
  const { data } = await apiClient.get(apiRoutes.activities.categories.path);
  return data.data ?? [];
}
