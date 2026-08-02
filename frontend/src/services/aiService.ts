import { api } from "./api";
import type {
  SummarizeResponse,
  RootCauseResponse,
  RecommendationResponse,
  ChatMessage,
} from "@/types";

export async function summarize(uploaded_file_id: string): Promise<SummarizeResponse> {
  const { data } = await api.post<SummarizeResponse>("/ai/summarize", { uploaded_file_id });
  return data;
}

export async function rootCause(uploaded_file_id: string): Promise<RootCauseResponse> {
  const { data } = await api.post<RootCauseResponse>("/ai/root-cause", { uploaded_file_id });
  return data;
}

export async function recommendations(uploaded_file_id: string): Promise<RecommendationResponse> {
  const { data } = await api.post<RecommendationResponse>("/ai/recommendations", { uploaded_file_id });
  return data;
}

export async function chat(question: string, uploaded_file_id?: string, history?: ChatMessage[]) {
  const { data } = await api.post<{ answer: string }>("/ai/chat", {
    question,
    uploaded_file_id,
    history,
  });
  return data.answer;
}
