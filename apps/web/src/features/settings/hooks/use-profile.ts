import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchProfile,
  updateProfile,
  fetchSavedDestinations,
  removeSavedDestination,
} from "../api/settings-api";
import { useAuthStore } from "@/stores/auth-store";
import type { UpdateProfileInput } from "@template/shared";
import toast from "react-hot-toast";

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });
}

export function useSavedDestinations() {
  return useQuery({
    queryKey: ["destinations", "saved"],
    queryFn: fetchSavedDestinations,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);
  const currentToken = useAuthStore((state) => state.accessToken);

  return useMutation({
    mutationFn: (payload: UpdateProfileInput) => updateProfile(payload),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (currentToken) {
        setSession({
          accessToken: currentToken,
          user: updatedUser,
        });
      }
      toast.success("Profile preferences updated!");
    },
    onError: () => {
      toast.error("Failed to update profile.");
    },
  });
}

export function useRemoveSavedDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cityId: string) => removeSavedDestination(cityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["destinations", "saved"] });
      toast.success("Removed from saved destinations.");
    },
    onError: () => {
      toast.error("Failed to remove destination.");
    },
  });
}
