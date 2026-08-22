import { z } from "zod";

export const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["admin", "member"]).default("member"),
  language: z.string().default("en"),
  photoUrl: z.string().nullable().optional(),
  createdAt: z.date().or(z.string()).optional(),
});

export const signupInputSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(64),
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(64, "Password must be under 64 characters."),
  language: z.string().optional().default("en"),
  photoUrl: z.string().url().optional(),
});

export const loginInputSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(64, "Password must be under 64 characters."),
  rememberMe: z.boolean().optional().default(true),
});

export const updateProfileInputSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters.")
    .max(64)
    .optional(),
  email: z.string().email("Enter a valid email address.").optional(),
  language: z.string().min(2).max(10).optional(),
  photoUrl: z.string().url("Enter a valid image URL.").nullable().optional(),
});

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(64, "Password must be under 64 characters."),
});

export const authSessionSchema = z.object({
  accessToken: z.string(),
  user: authUserSchema,
});

export type AuthUser = z.infer<typeof authUserSchema>;
export type SignupInput = z.infer<typeof signupInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
