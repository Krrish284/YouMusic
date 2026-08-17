export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface TokenResponse {
  user: User;
  message: string;
}

export interface SearchResult {
  id: string;
  title: string;
  url: string;
  thumbnail: string | null;
  duration: number | null;
  channel: string | null;
  view_count: number | null;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
}

export interface FormatInfo {
  format_id: string;
  ext: string;
  resolution: string | null;
  fps: number | null;
  filesize: number | null;
}

export interface FormatsResponse {
  title: string;
  duration: number | null;
  thumbnail: string | null;
  formats: FormatInfo[];
}

export interface DownloadLog {
  id: string;
  video_url: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  format_id: string;
  created_at: string;
}

export interface HealthResponse {
  status: string;
  version: string;
}
