import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { AuthUser } from "../types/auth";
import type { LoginFormValues } from "../schemas/authSchema";
import { authApi } from "../api/authApi";
import { getStoredToken, setStoredToken } from "../api/httpClient";
import { AuthContext } from "./auth-context";
import type { AuthContextValue } from "./auth-context";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getStoredToken()
  );
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(() =>
    Boolean(getStoredToken())
  );

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    const controller = new AbortController();

    async function restoreSession() {
      try {
        const currentUser = await authApi.getMe(controller.signal);
        setUser(currentUser);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setStoredToken(null);
        setAccessToken(null);
        setUser(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsAuthLoading(false);
        }
      }
    }

    void restoreSession();

    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials: LoginFormValues) => {
    const response = await authApi.login(credentials);
    setStoredToken(response.accessToken);
    setAccessToken(response.accessToken);
    setUser({
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
    });
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      isAuthLoading,
      login,
      logout,
    }),
    [user, accessToken, isAuthLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
