import { api } from "./api";
import type { AuthResponse } from "@/types";

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
  return data;
}

export async function register(
  full_name: string,
  email: string,
  password: string,
  role: string = "devops_engineer"
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", { full_name, email, password, role });
  return data;
}

export async function getMe() {
  const { data } = await api.get("/auth/me");
  return data;
}
