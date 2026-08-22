import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  fetchSavedDestinations,
  removeSavedDestination,
} from "../api/settings-api";
import { useAuthStore } from "@/stores/auth-store";
import type { ChangePasswordInput, UpdateProfileInput } from "@template/shared";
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

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordInput) => changePassword(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Password updated successfully!");
    },
    onError: (err: {
      response?: { data?: { message?: string } };
      message?: string;
    }) => {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to update password.",
      );
    },
  });
}

export function useDeleteAccount() {
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      clearSession();
      toast.success("Your account and data have been removed.");
      window.location.href = "/";
    },
    onError: () => {
      toast.error("Failed to delete account.");
    },
  });
}

export function useRemoveSavedDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cityId: string) => removeSavedDestination(cityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["destinations", "saved"] });
      queryClient.invalidateQueries({ queryKey: ["cities", "saved"] });
      toast.success("Removed from saved destinations.");
    },
    onError: () => {
      toast.error("Failed to remove destination.");
    },
  });
}
