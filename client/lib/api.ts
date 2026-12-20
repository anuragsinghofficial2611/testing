export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export interface User {
  id: number;
  email: string;
  name: string;
  avatarUrl: string | null;
  hasPassword: boolean;
  providers: string[];
  createdAt: string;
}

export interface XAccount {
  id: string;
  username: string;
  name: string;
  profile_image_url: string | null;
  expiresAt: number | null;
  connectedAt: string;
  updatedAt: string;
  hasRefreshToken: boolean;
}

export interface SessionPayload {
  authenticated: boolean;
  user: User | null;
  xAccount: XAccount | null;
}

export interface ProvidersPayload {
  google: boolean;
  github: boolean;
  ai: boolean;
  x: boolean;
  linkedin?: boolean;
}

export interface PostRecord {
  id: number;
  x_user_id: string | null;
  x_username: string | null;
  x_post_id: string | null;
  content: string;
  ai_prompt: string | null;
  status: "published" | "failed";
  error_message: string | null;
  created_at: string;
}

export interface AiDraft {
  angle: string;
  text: string;
}

export interface AiGenerateResponse {
  provider: string;
  model: string;
  drafts: AiDraft[];
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to reach the PostX API server. Make sure the backend is running."
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error || data?.message || `Request failed (${response.status})`
    );
  }

  return data as T;
}
