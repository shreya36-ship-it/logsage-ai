import { api } from "./api";
import type { LogListResponse, UploadResponse } from "@/types";

export interface LogFilters {
  date_from?: string;
  date_to?: string;
  service?: string;
  level?: string;
  keyword?: string;
  ip_address?: string;
  module?: string;
  page?: number;
  page_size?: number;
}

export async function uploadLogFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<UploadResponse>("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function fetchLogs(filters: LogFilters = {}): Promise<LogListResponse> {
  const { data } = await api.get<LogListResponse>("/logs", { params: filters });
  return data;
}

export async function deleteLog(logId: string): Promise<void> {
  await api.delete(`/logs/${logId}`);
}

export async function searchLogs(query: string) {
  const { data } = await api.get("/search", { params: { q: query } });
  return data;
}
