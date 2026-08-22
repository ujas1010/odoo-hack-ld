import axios from "axios";
import { env } from "@/config/env";
import type { ApiError } from "@/types/api";
import { useAuthStore } from "@/stores/auth-store";

export const apiClient = axios.create({
  baseURL: env.VITE_API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearSession();
    }

    const responseData = error.response?.data;
    let extractedMessage = "Something went wrong while talking to the API.";

    if (responseData) {
      // Backend Zod validation errors: { message, issues: { fieldErrors, formErrors } }
      const fieldErrors = responseData.issues?.fieldErrors as
        | Record<string, string[] | undefined>
        | undefined;
      const formErrors = responseData.issues?.formErrors as
        | string[]
        | undefined;
      const firstFieldError = fieldErrors
        ? Object.values(fieldErrors).find(
            (msgs) => msgs && msgs.length > 0,
          )?.[0]
        : undefined;

      if (firstFieldError) {
        extractedMessage = firstFieldError;
      } else if (formErrors && formErrors[0]) {
        extractedMessage = formErrors[0];
      } else if (typeof responseData.message === "string") {
        extractedMessage = responseData.message;
      } else if (
        Array.isArray(responseData.errors) &&
        responseData.errors.length > 0
      ) {
        const firstErr = responseData.errors[0];
        extractedMessage =
          typeof firstErr === "string"
            ? firstErr
            : firstErr?.message || JSON.stringify(firstErr);
      } else if (typeof responseData.error === "string") {
        extractedMessage = responseData.error;
      }
    } else if (error.message) {
      extractedMessage = error.message;
    }

    const normalizedError: ApiError = {
      message: extractedMessage,
      statusCode: error.response?.status,
    };

    return Promise.reject(normalizedError);
  },
);
