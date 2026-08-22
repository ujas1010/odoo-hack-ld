import {
  apiRoutes,
  type ActivityListInput,
  type ActivityResponse,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export async function fetchActivities(
  params?: ActivityListInput,
): Promise<{ activities: ActivityResponse[]; total: number }> {
  const { data } = await apiClient.get(apiRoutes.activities.list.path, {
    params,
  });
  if (Array.isArray(data.data)) {
    return { activities: data.data, total: data.data.length };
  }
  const items: ActivityResponse[] =
    data.data?.items ??
    data.data?.activities ??
    (Array.isArray(data) ? data : []);
  const total: number =
    data.data?.pagination?.total ?? data.data?.total ?? items.length;
  return {
    activities: items,
    total,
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
