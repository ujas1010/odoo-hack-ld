import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  AddStopInput,
  UpdateStopInput,
  AddPlannedActivityInput,
  UpdatePlannedActivityInput,
} from "@template/shared";
import toast from "react-hot-toast";
import {
  fetchFullItinerary,
  fetchStops,
  addStop,
  updateStop,
  deleteStop,
  reorderStops,
  addPlannedActivity,
  updatePlannedActivity,
  deletePlannedActivity,
  reorderPlannedActivities,
  generateAiSuggestions,
} from "../api/itinerary-api";

export const ITINERARY_KEYS = {
  all: ["itinerary"] as const,
  full: (tripId: string) => [...ITINERARY_KEYS.all, "full", tripId] as const,
  stops: (tripId: string) => [...ITINERARY_KEYS.all, "stops", tripId] as const,
};

function getErrorMessage(err: unknown, fallback: string): string {
  const errorObj = err as {
    message?: string;
    response?: { data?: { message?: string } };
  };
  return errorObj?.response?.data?.message || errorObj?.message || fallback;
}

export function useFullItinerary(tripId: string | undefined) {
  return useQuery({
    queryKey: tripId ? ITINERARY_KEYS.full(tripId) : ITINERARY_KEYS.all,
    queryFn: () => fetchFullItinerary(tripId!),
    enabled: Boolean(tripId),
    staleTime: 30 * 1000,
  });
}

export function useStops(tripId: string | undefined) {
  return useQuery({
    queryKey: tripId ? ITINERARY_KEYS.stops(tripId) : ITINERARY_KEYS.all,
    queryFn: () => fetchStops(tripId!),
    enabled: Boolean(tripId),
  });
}

export function useAddStop(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddStopInput) => addStop(tripId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.stops(tripId) });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      toast.success("Destination stop added successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to add stop."));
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
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.stops(tripId) });
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      toast.success("Stop dates updated successfully!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update stop."));
    },
  });
}

export function useDeleteStop(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (stopId: string) => deleteStop(tripId, stopId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.stops(tripId) });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      toast.success("Stop removed from itinerary.");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete stop."));
    },
  });
}

export function useReorderStops(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: { id: string; order: number }[]) =>
      reorderStops(tripId, items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.stops(tripId) });
      toast.success("Stops sequence updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to reorder stops."));
    },
  });
}

export function useAddPlannedActivity(tripId: string, stopId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      args:
        | AddPlannedActivityInput
        | { stopId: string; payload: AddPlannedActivityInput },
    ) => {
      if ("stopId" in args && "payload" in args) {
        return addPlannedActivity(tripId, args.stopId, args.payload);
      }
      if (!stopId) {
        throw new Error("stopId is required to add planned activity");
      }
      return addPlannedActivity(
        tripId,
        stopId,
        args as AddPlannedActivityInput,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      toast.success("Activity scheduled!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to schedule activity."));
    },
  });
}

export function useUpdatePlannedActivity(tripId: string, stopId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      stopId: targetStopId,
      plannedActivityId,
      payload,
    }: {
      stopId?: string;
      plannedActivityId: string;
      payload: UpdatePlannedActivityInput;
    }) => {
      const activeStopId = targetStopId || stopId;
      if (!activeStopId) {
        throw new Error("stopId is required to update planned activity");
      }
      return updatePlannedActivity(
        tripId,
        activeStopId,
        plannedActivityId,
        payload,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      toast.success("Activity details updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update activity."));
    },
  });
}

export function useDeletePlannedActivity(tripId: string, stopId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      args: string | { stopId: string; plannedActivityId: string },
    ) => {
      if (typeof args === "object") {
        return deletePlannedActivity(
          tripId,
          args.stopId,
          args.plannedActivityId,
        );
      }
      if (!stopId) {
        throw new Error("stopId is required to delete planned activity");
      }
      return deletePlannedActivity(tripId, stopId, args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["budget", tripId] });
      toast.success("Activity removed from schedule.");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to delete activity."));
    },
  });
}

export function useReorderPlannedActivities(tripId: string, stopId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: { id: string; order: number }[]) =>
      reorderPlannedActivities(tripId, stopId, items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      toast.success("Activities order updated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to reorder activities."));
    },
  });
}

export function useGenerateAiSuggestions(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload?: {
      interests?: string[];
      pace?: "relaxed" | "moderate" | "packed";
    }) => generateAiSuggestions(tripId, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ITINERARY_KEYS.full(tripId) });
      toast.success(data.message || "Smart activity suggestions generated!");
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to generate suggestions."));
    },
  });
}
