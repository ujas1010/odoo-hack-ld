import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { CityListInput } from "@template/shared";
import toast from "react-hot-toast";
import {
  fetchCities,
  fetchCityById,
  fetchSavedDestinations,
  toggleSavedDestination,
} from "../api/cities-api";

export const CITY_KEYS = {
  all: ["cities"] as const,
  list: (params?: CityListInput) => [...CITY_KEYS.all, "list", params] as const,
  detail: (id: string) => [...CITY_KEYS.all, "detail", id] as const,
  saved: () => [...CITY_KEYS.all, "saved"] as const,
};

export function useCities(params?: CityListInput) {
  return useQuery({
    queryKey: CITY_KEYS.list(params),
    queryFn: () => fetchCities(params),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCity(cityId?: string) {
  return useQuery({
    queryKey: CITY_KEYS.detail(cityId ?? ""),
    queryFn: () => fetchCityById(cityId!),
    enabled: Boolean(cityId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSavedDestinations() {
  return useQuery({
    queryKey: CITY_KEYS.saved(),
    queryFn: fetchSavedDestinations,
    staleTime: 60 * 1000,
  });
}

export function useToggleSavedDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cityId: string) => toggleSavedDestination(cityId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CITY_KEYS.saved() });
      queryClient.invalidateQueries({ queryKey: ["destinations", "saved"] });
      if (data.isSaved) {
        toast.success("Destination added to your saved bookmarks!");
      } else {
        toast.success("Destination removed from saved bookmarks.");
      }
    },
    onError: () => {
      toast.error("Failed to update saved destinations.");
    },
  });
}
