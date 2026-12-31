import createClient from "openapi-fetch";
import type { paths } from "./schema";

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return process.env.API_INTERNAL_URL || "http://localhost:8000";
  }
  return import.meta.env.VITE_API_BASE_URL || "";
}

export function createApiClient() {
  return createClient<paths>({
    baseUrl: getApiBaseUrl(),
    credentials: "include",
  });
}
