import { createContext } from "react";
import type { AuthUser } from "../types/auth";
import type { LoginFormValues } from "../schemas/authSchema";

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  login: (credentials: LoginFormValues) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
