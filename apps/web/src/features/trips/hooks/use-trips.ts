import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchTrips,
  fetchTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  copyTrip,
} from "../api/trips-api";
import type { CreateTripInput, UpdateTripInput } from "@template/shared";
import toast from "react-hot-toast";

export function useTrips() {
  return useQuery({
    queryKey: ["trips"],
    queryFn: fetchTrips,
  });
}

export function useTrip(id: string | undefined) {
  return useQuery({
    queryKey: ["trips", id],
    queryFn: () => fetchTripById(id!),
    enabled: Boolean(id),
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTripInput) => createTrip(payload),
    onSuccess: (newTrip) => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Trip "${newTrip.name}" created successfully!`);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to create trip.";
      toast.error(msg);
    },
  });
}

export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTripInput }) =>
      updateTrip(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["trips", updated.id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Trip updated successfully.");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to update trip.";
      toast.error(msg);
    },
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTrip(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Trip deleted.");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to delete trip.";
      toast.error(msg);
    },
  });
}

export function useCopyTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => copyTrip(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Copied trip: "${res.trip.name}"`);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message || "Failed to copy trip.";
      toast.error(msg);
    },
  });
}
