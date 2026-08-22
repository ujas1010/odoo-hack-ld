import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchPublicTrip,
  generateShareLink,
  revokeShareLink,
  duplicatePublicTrip,
} from "../api/share-api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export function usePublicTrip(slug: string | undefined) {
  return useQuery({
    queryKey: ["public-trip", slug],
    queryFn: () => fetchPublicTrip(slug!),
    enabled: Boolean(slug),
  });
}

export function useGenerateShareLink(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => generateShareLink(tripId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      navigator.clipboard.writeText(
        data.shareUrl || `${window.location.origin}/share/${data.shareSlug}`,
      );
      toast.success("Public share link generated and copied to clipboard!");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message ||
        "Failed to generate share link.";
      toast.error(msg);
    },
  });
}

export function useRevokeShareLink(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => revokeShareLink(tripId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      toast.success("Share link revoked. Trip is now private.");
    },
    onError: () => {
      toast.error("Failed to revoke share link.");
    },
  });
}

export function useDuplicatePublicTrip() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ tripId, name }: { tripId: string; name?: string }) =>
      duplicatePublicTrip(tripId, name ? { name } : undefined),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Copied "${res.trip.name}" to your account!`);
      navigate(`/app/trips/${res.newTripId}/builder`);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { message?: string })?.message ||
        "Please sign in to copy this itinerary.";
      toast.error(msg);
    },
  });
}
