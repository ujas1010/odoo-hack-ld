import {
  apiRoutes,
  authSessionSchema,
  type AuthSession,
  type LoginInput,
  type SignupInput,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export async function login(payload: LoginInput): Promise<AuthSession> {
  const { data } = await apiClient.post(apiRoutes.auth.login.path, payload);
  return authSessionSchema.parse(data.data);
}

export async function signup(payload: SignupInput): Promise<AuthSession> {
  const { data } = await apiClient.post(apiRoutes.auth.signup.path, payload);
  return authSessionSchema.parse(data.data);
}
