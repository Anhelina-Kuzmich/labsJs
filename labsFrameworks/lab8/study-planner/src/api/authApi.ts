import { httpClient } from "./httpClient";
import type { AuthUser, LoginResponse } from "../types/auth";
import type { LoginFormValues } from "../schemas/authSchema";

export const authApi = {
  login(credentials: LoginFormValues): Promise<LoginResponse> {
    return httpClient.post<LoginResponse>("/auth/login", {
      username: credentials.username,
      password: credentials.password,
      expiresInMins: 60,
    });
  },

  getMe(signal?: AbortSignal): Promise<AuthUser> {
    return httpClient.get<AuthUser>("/auth/me", { signal, requiresAuth: true });
  },
};
