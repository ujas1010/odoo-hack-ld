import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  appRoutes,
  loginInputSchema,
  signupInputSchema,
  type LoginInput,
  type SignupInput,
} from "@template/shared";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import type { z } from "zod";
import { login, signup } from "@/features/auth/api/auth-service";
import { useAuthStore } from "@/stores/auth-store";

type LoginFormValues = z.input<typeof loginInputSchema>;
type SignupFormValues = z.input<typeof signupInputSchema>;

export function useAuthForm() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: {
      email: "demo@globetrotter.com",
      password: "Password123!",
      rememberMe: true,
    },
  });

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupInputSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      language: "en",
    },
  });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (session) => {
      setSession(session);
      toast.success(`Welcome back, ${session.user.name}!`);
      navigate(appRoutes.dashboard);
    },
    onError: (error: { message?: string }) => {
      toast.error(error.message || "Invalid credentials. Please try again.");
    },
  });

  const signupMutation = useMutation({
    mutationFn: signup,
    onSuccess: (session) => {
      setSession(session);
      toast.success(
        `Account created successfully! Welcome, ${session.user.name}!`,
      );
      navigate(appRoutes.dashboard);
    },
    onError: (error: { message?: string }) => {
      toast.error(
        error.message || "Registration failed. Email may already be in use.",
      );
    },
  });

  const onLoginSubmit = loginForm.handleSubmit((values) =>
    loginMutation.mutate(values as LoginInput),
  );

  const onSignupSubmit = signupForm.handleSubmit((values) =>
    signupMutation.mutate(values as SignupInput),
  );

  const handleQuickFill = (type: "demo" | "admin") => {
    if (type === "demo") {
      loginForm.setValue("email", "demo@globetrotter.com");
      loginForm.setValue("password", "Password123!");
    } else {
      loginForm.setValue("email", "admin@globetrotter.com");
      loginForm.setValue("password", "Password123!");
    }
  };

  return {
    mode,
    setMode,
    showPassword,
    setShowPassword,
    loginForm,
    signupForm,
    onLoginSubmit,
    onSignupSubmit,
    isPending: loginMutation.isPending || signupMutation.isPending,
    handleQuickFill,
  };
}
