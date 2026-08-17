import type {
  TokenResponse,
  SearchResponse,
  FormatsResponse,
  DownloadLog,
  HealthResponse,
} from "@/types";

const API_BASE = "/api";

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function signup(
  email: string,
  password: string
): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function login(
  email: string,
  password: string
): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  await apiFetch<{ message: string }>("/auth/logout", { method: "POST" });
}

export async function getMe(): Promise<TokenResponse["user"]> {
  return apiFetch<TokenResponse["user"]>("/auth/me");
}

export async function searchMusic(query: string): Promise<SearchResponse> {
  return apiFetch<SearchResponse>(
    `/music/search?q=${encodeURIComponent(query)}`
  );
}

export async function getFormats(videoUrl: string): Promise<FormatsResponse> {
  return apiFetch<FormatsResponse>(
    `/music/formats?video_url=${encodeURIComponent(videoUrl)}`
  );
}

export async function streamContent(
  videoUrl: string,
  formatId: string
): Promise<Response> {
  return fetch(`${API_BASE}/music/stream`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ video_url: videoUrl, format_id: formatId }),
  });
}

export async function getDownloadHistory(
  limit = 20,
  offset = 0
): Promise<DownloadLog[]> {
  return apiFetch<DownloadLog[]>(
    `/downloads/?limit=${limit}&offset=${offset}`
  );
}

export async function getDownloadCount(): Promise<{ count: number }> {
  return apiFetch<{ count: number }>("/downloads/count");
}

export async function checkHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/health");
}
