import axios from "axios";

export const api = axios.create({
  baseURL: "https://logsage-ai.onrender.com/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("logsage_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("logsage_token");
      localStorage.removeItem("logsage_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
