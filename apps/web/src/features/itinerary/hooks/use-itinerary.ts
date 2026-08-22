import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchFullItinerary,
  addStop,
  updateStop,
  deleteStop,
  reorderStops,
  addPlannedActivity,
  updatePlannedActivity,
  deletePlannedActivity,
  searchCities,
  searchActivities,
  fetchActivityCategories,
  fetchAiSuggestions,
} from "../api/itinerary-api";
import type {
  AddStopInput,
  UpdateStopInput,
  AddPlannedActivityInput,
  UpdatePlannedActivityInput,
} from "@template/shared";
import toast from "react-hot-toast";

export function useFullItinerary(tripId: string | undefined) {
  return useQuery({
    queryKey: ["itinerary", tripId],
    queryFn: () => fetchFullItinerary(tripId!),
    enabled: Boolean(tripId),
  });
}

export function useCities(params?: {
  search?: string;
  country?: string;
  sortBy?: "popularity" | "costIndex" | "name";
}) {
  return useQuery({
    queryKey: ["cities", params],
    queryFn: () => searchCities(params),
  });
}

export function useActivities(params?: {
  cityId?: string;
  category?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["activities", params],
    queryFn: () => searchActivities(params),
  });
}

export function useActivityCategories() {
  return useQuery({
    queryKey: ["activity-categories"],
    queryFn: fetchActivityCategories,
  });
}

export function useAiSuggestions(tripId: string | undefined) {
  return useQuery({
    queryKey: ["ai-suggestions", tripId],
    queryFn: () => fetchAiSuggestions(tripId!),
    enabled: Boolean(tripId),
  });
}

export function useAddStop(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddStopInput) => addStop(tripId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Destination stop added to route!");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to add stop.";
      toast.error(msg);
    },
  });
}

export function useUpdateStop(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      stopId,
      payload,
    }: {
      stopId: string;
      payload: UpdateStopInput;
    }) => updateStop(tripId, stopId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      toast.success("Stop updated.");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to update stop.";
      toast.error(msg);
    },
  });
}

export function useDeleteStop(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (stopId: string) => deleteStop(tripId, stopId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Stop removed from itinerary.");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to delete stop.";
      toast.error(msg);
    },
  });
}

export function useReorderStops(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (stops: { id: string; order: number }[]) =>
      reorderStops(tripId, stops),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      toast.success("Stops sequence updated.");
    },
    onError: () => {
      toast.error("Failed to reorder stops.");
    },
  });
}

export function useAddPlannedActivity(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      stopId,
      payload,
    }: {
      stopId: string;
      payload: AddPlannedActivityInput;
    }) => addPlannedActivity(tripId, stopId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Activity scheduled!");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message ||
        "Failed to schedule activity.";
      toast.error(msg);
    },
  });
}

export function useUpdatePlannedActivity(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      stopId,
      plannedActivityId,
      payload,
    }: {
      stopId: string;
      plannedActivityId: string;
      payload: UpdatePlannedActivityInput;
    }) => updatePlannedActivity(tripId, stopId, plannedActivityId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      toast.success("Activity updated.");
    },
    onError: () => {
      toast.error("Failed to update activity.");
    },
  });
}

export function useDeletePlannedActivity(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      stopId,
      plannedActivityId,
    }: {
      stopId: string;
      plannedActivityId: string;
    }) => deletePlannedActivity(tripId, stopId, plannedActivityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Activity removed.");
    },
    onError: () => {
      toast.error("Failed to remove activity.");
    },
  });
}
