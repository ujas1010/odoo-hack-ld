import { useQuery } from "@tanstack/react-query";
import type { ActivityListQuery } from "@template/shared";
import {
  fetchActivities,
  fetchActivityById,
  fetchActivityCategories,
} from "../api/activities-api";

export const ACTIVITY_KEYS = {
  all: ["activities"] as const,
  list: (params?: ActivityListQuery) =>
    [...ACTIVITY_KEYS.all, "list", params] as const,
  detail: (id: string) => [...ACTIVITY_KEYS.all, "detail", id] as const,
  categories: () => [...ACTIVITY_KEYS.all, "categories"] as const,
};

export function useActivities(params?: ActivityListQuery) {
  return useQuery({
    queryKey: ACTIVITY_KEYS.list(params),
    queryFn: () => fetchActivities(params),
    staleTime: 5 * 60 * 1000,
  });
}

export function useActivity(activityId?: string) {
  return useQuery({
    queryKey: ACTIVITY_KEYS.detail(activityId ?? ""),
    queryFn: () => fetchActivityById(activityId!),
    enabled: Boolean(activityId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useActivityCategories() {
  return useQuery({
    queryKey: ACTIVITY_KEYS.categories(),
    queryFn: fetchActivityCategories,
    staleTime: 15 * 60 * 1000,
  });
}
