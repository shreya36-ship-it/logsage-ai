export type UserRole = "admin" | "devops_engineer" | "viewer";

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export type LogLevel = "DEBUG" | "INFO" | "WARNING" | "ERROR" | "CRITICAL";

export interface LogEntry {
  id: string;
  timestamp: string | null;
  level: LogLevel;
  service: string | null;
  module: string | null;
  message: string;
  ip_address: string | null;
  request_id: string | null;
  error_code: string | null;
  created_at: string;
}

export interface LogListResponse {
  total: number;
  page: number;
  page_size: number;
  items: LogEntry[];
}

export interface UploadResponse {
  uploaded_file_id: string;
  original_filename: string;
  status: string;
  total_lines: number;
  parsed_lines: number;
  failed_lines: number;
}

export interface DashboardMetrics {
  total_logs: number;
  total_errors: number;
  total_warnings: number;
  total_critical: number;
  upload_count: number;
  average_response_time_ms: number | null;
  most_affected_service: string | null;
}

export interface TimeSeriesPoint {
  label: string;
  value: number;
}

export interface ServiceHealth {
  service: string;
  error_count: number;
  warning_count: number;
  health_score: number;
}

export interface DashboardResponse {
  metrics: DashboardMetrics;
  errors_by_hour: TimeSeriesPoint[];
  warnings_by_hour: TimeSeriesPoint[];
  log_level_distribution: TimeSeriesPoint[];
  top_error_types: TimeSeriesPoint[];
  service_health: ServiceHealth[];
  recent_activity: string[];
}

export interface SummarizeResponse {
  total_logs: number;
  errors: number;
  warnings: number;
  critical: number;
  most_affected_service: string | null;
  possible_root_cause: string | null;
  recommended_fix: string | null;
  summary_text: string;
}

export interface RootCauseResponse {
  category: string;
  explanation: string;
  confidence: number;
  severity: string;
}

export interface RecommendationResponse {
  detected_issue: string;
  recommendations: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
