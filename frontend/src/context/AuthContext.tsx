import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { User } from "@/types";
import * as authService from "@/services/authService";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (full_name: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("logsage_user");
    const token = localStorage.getItem("logsage_token");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  function persistSession(token: string, userData: User) {
    localStorage.setItem("logsage_token", token);
    localStorage.setItem("logsage_user", JSON.stringify(userData));
    setUser(userData);
  }

  async function login(email: string, password: string) {
    const response = await authService.login(email, password);
    persistSession(response.access_token, response.user);
  }

  async function register(full_name: string, email: string, password: string, role: string = "devops_engineer") {
    const response = await authService.register(full_name, email, password, role);
    persistSession(response.access_token, response.user);
  }

  function logout() {
    localStorage.removeItem("logsage_token");
    localStorage.removeItem("logsage_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
