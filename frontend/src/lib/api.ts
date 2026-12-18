import {
  AdminStats,
  Comment,
  Community,
  ContentFlag,
  Conversation,
  Hashtag,
  Message,
  Notification,
  Post,
  Reel,
  Story,
  User,
} from "@/types";
import { mockPosts, mockUsers } from "./mockData";

export function getApiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
  if (configured) return configured;
  if (typeof window !== "undefined") {
    const { hostname } = window.location;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return "http://localhost:8000";
    }
  }
  return "";
}

export function getWsBaseUrl(): string {
  const wsEnv = (process.env.NEXT_PUBLIC_WS_URL || "").replace(/\/+$/, "");
  if (wsEnv) return wsEnv;
  const apiBase = getApiBase();
  if (apiBase) {
    return apiBase.replace(/^http/, "ws");
  }
  return "";
}

const ACCESS_KEY = "socialsphere_access_token";
const REFRESH_KEY = "socialsphere_refresh_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setAuthTokens(access: string, refresh?: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

async function refreshAccessToken(): Promise<string | null> {
  const base = getApiBase();
  const refresh = getRefreshToken();
  if (!base || !refresh) return null;
  try {
    const res = await fetch(`${base}/api/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearAuthTokens();
      return null;
    }
    const data = (await res.json()) as { access?: string; refresh?: string };
    if (data.access) {
      setAuthTokens(data.access, data.refresh);
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
  allowRetry = true
): Promise<T | null> {
  const base = getApiBase();
  if (!base) return null;

  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${base}${path}`, {
      ...options,
      headers,
    });

    if (res.status === 401 && allowRetry && getRefreshToken()) {
      const nextToken = await refreshAccessToken();
      if (nextToken) {
        return apiFetch<T>(
          path,
          {
            ...options,
            headers: {
              ...headers,
              Authorization: `Bearer ${nextToken}`,
            },
          },
          false
        );
      }
    }

    if (!res.ok) return null;
    if (res.status === 204) return {} as T;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiFetchStrict<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null }> {
  const base = getApiBase();
  if (!base) {
    return { data: null, error: "Backend API URL is not configured." };
  }
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  try {
    const res = await fetch(`${base}${path}`, { ...options, headers });
    const text = await res.text();
    const parsed = text ? JSON.parse(text) : {};
    if (!res.ok) {
      const msg =
        parsed?.detail ||
        parsed?.error ||
        parsed?.non_field_errors?.[0] ||
        (typeof parsed === "object"
          ? Object.values(parsed).flat().join(" ")
          : "Request failed");
      return { data: null, error: String(msg || `Error ${res.status}`) };
    }
    return { data: parsed as T, error: null };
  } catch {
    return { data: null, error: "Unable to reach the backend server." };
  }
}

function unwrapPaginated<T>(data: { results?: T[] } | T[] | null): T[] | null {
  if (!data) return null;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  return null;
}

// --- Auth & Users ---

export interface AuthTokenResponse {
  access: string;
  refresh: string;
  user: User;
}

export async function loginWithCredentials(
  identifier: string,
  password: string
): Promise<{ data: AuthTokenResponse | null; error: string | null }> {
  return apiFetchStrict<AuthTokenResponse>("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify({ username: identifier, password }),
  });
}

export async function registerAccount(payload: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}): Promise<{ data: AuthTokenResponse | null; error: string | null }> {
  return apiFetchStrict<AuthTokenResponse>("/api/auth/register/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(): Promise<User | null> {
  return apiFetch<User>("/api/auth/me/");
}

export async function updateCurrentUser(patch: Partial<User>): Promise<User | null> {
  return apiFetch<User>("/api/auth/me/", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function fetchUserProfile(username: string): Promise<User | null> {
  return apiFetch<User>(`/api/users/profile/${encodeURIComponent(username)}/`);
}

export async function toggleFollowUser(
  username: string
): Promise<{ is_following: boolean; followers_count?: number } | null> {
  return apiFetch<{ is_following: boolean; followers_count?: number }>(
    `/api/users/follow/${encodeURIComponent(username)}/`,
    { method: "POST" }
  );
}

export async function searchUsers(query: string): Promise<User[]> {
  const remote = await apiFetch<{ results?: User[] } | User[]>(
    `/api/users/search/?q=${encodeURIComponent(query)}`
  );
  const list = unwrapPaginated(remote);
  if (list) return list;

  if (!query.trim()) return mockUsers;
  const q = query.toLowerCase();
  return mockUsers.filter(
    (u) =>
      u.username.toLowerCase().includes(q) ||
      `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
      u.bio.toLowerCase().includes(q)
  );
}

// --- Posts & Hashtags ---

export async function fetchFeedPosts(params?: {
  tab?: "forYou" | "following" | "trending";
  author?: string;
  hashtag?: string;
  q?: string;
}): Promise<{ posts: Post[]; source: "api" | "mock" }> {
  const sp = new URLSearchParams();
  if (params?.tab && params.tab !== "forYou") sp.set("tab", params.tab);
  if (params?.author) sp.set("author", params.author);
  if (params?.hashtag) sp.set("hashtag", params.hashtag);
  if (params?.q) sp.set("q", params.q);
  const qs = sp.toString() ? `?${sp.toString()}` : "";

  const remote = await apiFetch<{ results?: Post[] } | Post[]>(`/api/posts/${qs}`);
  const list = unwrapPaginated(remote);
  if (list) {
    return { posts: list, source: "api" };
  }
  return { posts: mockPosts, source: "mock" };
}

export async function fetchPostById(id: number): Promise<Post | null> {
  return apiFetch<Post>(`/api/posts/${id}/`);
}

export async function createPostApi(payload: {
  content: string;
  media_url?: string;
  media_type?: "text" | "image" | "video" | "poll";
  location?: string;
  is_ai_generated?: boolean;
}): Promise<Post | null> {
  return apiFetch<Post>("/api/posts/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updatePostApi(
  postId: number,
  patch: { content?: string; location?: string }
): Promise<Post | null> {
  return apiFetch<Post>(`/api/posts/${postId}/`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deletePostApi(postId: number): Promise<boolean> {
  const res = await apiFetch(`/api/posts/${postId}/`, { method: "DELETE" });
  return res !== null;
}

export async function toggleLikePostApi(
  postId: number
): Promise<{ liked: boolean; likes_count: number } | null> {
  return apiFetch<{ liked: boolean; likes_count: number }>(
    `/api/posts/${postId}/like/`,
    { method: "POST", body: JSON.stringify({ reaction: "like" }) }
  );
}

export async function toggleBookmarkPostApi(
  postId: number
): Promise<{ bookmarked: boolean } | null> {
  return apiFetch<{ bookmarked: boolean }>(`/api/posts/${postId}/bookmark/`, {
    method: "POST",
  });
}

export async function fetchPostCommentsApi(postId: number): Promise<Comment[] | null> {
  return apiFetch<Comment[]>(`/api/posts/${postId}/comments/`);
}

export async function createPostCommentApi(
  postId: number,
  content: string
): Promise<Comment | null> {
  return apiFetch<Comment>(`/api/posts/${postId}/comments/`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function fetchHashtagsApi(query = ""): Promise<Hashtag[] | null> {
  const qs = query ? `?q=${encodeURIComponent(query)}` : "";
  const remote = await apiFetch<{ results?: Hashtag[] } | Hashtag[]>(`/api/hashtags/${qs}`);
  return unwrapPaginated(remote);
}

// --- Stories & Reels ---

export async function fetchStoriesApi(): Promise<Story[] | null> {
  const remote = await apiFetch<{ results?: Story[] } | Story[]>("/api/stories/");
  return unwrapPaginated(remote);
}

export async function createStoryApi(payload: {
  media_url: string;
  caption?: string;
  media_type?: "image" | "video";
}): Promise<Story | null> {
  return apiFetch<Story>("/api/stories/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchReelsApi(): Promise<Reel[] | null> {
  const remote = await apiFetch<{ results?: Reel[] } | Reel[]>("/api/reels/");
  return unwrapPaginated(remote);
}

export async function createReelApi(payload: {
  video_url: string;
  caption: string;
  audio_title?: string;
}): Promise<Reel | null> {
  return apiFetch<Reel>("/api/reels/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleLikeReelApi(
  reelId: number
): Promise<{ liked: boolean; likes_count: number } | null> {
  return apiFetch<{ liked: boolean; likes_count: number }>(
    `/api/reels/${reelId}/like/`,
    { method: "POST" }
  );
}

// --- Chat & Messaging ---

export async function fetchConversationsApi(): Promise<Conversation[] | null> {
  const remote = await apiFetch<{ results?: Conversation[] } | Conversation[]>(
    "/api/conversations/"
  );
  return unwrapPaginated(remote);
}

export async function startDirectMessageApi(username: string): Promise<Conversation | null> {
  return apiFetch<Conversation>("/api/conversations/start_dm/", {
    method: "POST",
    body: JSON.stringify({ username }),
  });
}

export async function fetchConversationMessagesApi(
  convId: number
): Promise<Message[] | null> {
  return apiFetch<Message[]>(`/api/conversations/${convId}/messages/`);
}

export async function sendConversationMessageApi(
  convId: number,
  content: string,
  options?: {
    message_type?: "text" | "image" | "video" | "audio" | "file";
    attachment_url?: string;
  }
): Promise<Message | null> {
  return apiFetch<Message>(`/api/conversations/${convId}/messages/`, {
    method: "POST",
    body: JSON.stringify({
      content,
      message_type: options?.message_type || "text",
      attachment_url: options?.attachment_url || "",
    }),
  });
}

// --- Communities ---

export async function fetchCommunitiesApi(query = ""): Promise<Community[] | null> {
  const qs = query ? `?q=${encodeURIComponent(query)}` : "";
  const remote = await apiFetch<{ results?: Community[] } | Community[]>(
    `/api/communities/${qs}`
  );
  return unwrapPaginated(remote);
}

export async function createCommunityApi(payload: {
  name: string;
  description: string;
  is_private?: boolean;
  avatar_url?: string;
  banner_url?: string;
}): Promise<Community | null> {
  return apiFetch<Community>("/api/communities/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleJoinCommunityApi(
  slug: string
): Promise<{ joined: boolean; members_count: number } | null> {
  return apiFetch<{ joined: boolean; members_count: number }>(
    `/api/communities/${encodeURIComponent(slug)}/join_toggle/`,
    { method: "POST" }
  );
}

// --- Notifications ---

export async function fetchNotificationsApi(): Promise<Notification[] | null> {
  const remote = await apiFetch<{ results?: Notification[] } | Notification[]>(
    "/api/notifications/"
  );
  return unwrapPaginated(remote);
}

export async function markAllNotificationsReadApi(): Promise<boolean> {
  const res = await apiFetch("/api/notifications/mark_all_read/", {
    method: "POST",
  });
  return res !== null;
}

export async function markNotificationReadApi(id: number): Promise<boolean> {
  const res = await apiFetch(`/api/notifications/${id}/`, {
    method: "PATCH",
    body: JSON.stringify({ is_read: true }),
  });
  return res !== null;
}

// --- AI Services & Admin ---

export interface AICaptionResponse {
  caption: string;
  suggested_hashtags: string[];
  topic: string;
  tone: string;
  provider?: string;
}

export async function generateAICaption(
  topic: string,
  tone: string
): Promise<AICaptionResponse> {
  const remote = await apiFetch<AICaptionResponse>("/api/ai/generate-caption/", {
    method: "POST",
    body: JSON.stringify({ topic, tone }),
  });
  if (remote?.caption) return remote;

  const toneTemplates: Record<string, string> = {
    technical: `Breakthroughs in ${topic} demand architecture that scales horizontally without sacrificing developer velocity. Modular components, strict type invariants, and automated verification turn ambitious prototypes into rock-solid production systems.`,
    engaging: `Exploring ${topic} today and the possibilities are massive! Clean design + smart engineering = real impact. What are you building with it right now?`,
    casual: `Spent the morning diving into ${topic} — honestly loving how smooth the workflow feels once everything clicks together. Always learning!`,
  };

  return {
    caption: toneTemplates[tone] || toneTemplates.engaging,
    suggested_hashtags: [
      "#SoftwareArchitecture",
      "#AI",
      "#FullStack",
      "#BuildInPublic",
      "#CleanCode",
    ],
    topic,
    tone,
    provider: "local",
  };
}

export interface AISummarizeResponse {
  summary: string;
  sentiment: string;
  provider?: string;
}

export async function summarizeTextApi(text: string): Promise<AISummarizeResponse> {
  const remote = await apiFetch<AISummarizeResponse>("/api/ai/summarize/", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
  if (remote?.summary) return remote;

  const firstSentence = text.split(/[.!?]/)[0]?.trim() || text.slice(0, 100);
  return {
    summary: `Key Takeaway: ${firstSentence}. (${text.split(/\s+/).length} words distilled.)`,
    sentiment: "Positive & Constructive",
    provider: "local",
  };
}

export interface AIModerateResponse {
  is_safe: boolean;
  confidence: number;
  flags: string[];
}

export async function moderateContentApi(content: string): Promise<AIModerateResponse> {
  const remote = await apiFetch<AIModerateResponse>("/api/ai/moderate/", {
    method: "POST",
    body: JSON.stringify({ content }),
  });
  if (remote) return remote;

  const lowered = content.toLowerCase();
  const toxicWords = ["spam", "abuse", "hate", "illegal", "scam", "phishing"];
  const flags = toxicWords.some((w) => lowered.includes(w))
    ? ["Potentially unsolicited or inappropriate language"]
    : [];
  return {
    is_safe: flags.length === 0,
    confidence: flags.length === 0 ? 0.98 : 0.92,
    flags,
  };
}

export async function fetchContentFlagsApi(): Promise<ContentFlag[] | null> {
  const remote = await apiFetch<{ results?: ContentFlag[] } | ContentFlag[]>(
    "/api/ai/flags/"
  );
  return unwrapPaginated(remote);
}

export async function reviewContentFlagApi(
  id: number,
  decision: "approved" | "removed"
): Promise<ContentFlag | null> {
  return apiFetch<ContentFlag>(`/api/ai/flags/${id}/review/`, {
    method: "POST",
    body: JSON.stringify({ status: decision }),
  });
}

export async function fetchAdminStatsApi(): Promise<AdminStats | null> {
  return apiFetch<AdminStats>("/api/admin/stats/");
}

export interface MediaUploadResult {
  url: string;
  media_type: "image" | "video";
  source: "api" | "local";
  error?: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export async function uploadMediaApi(file: File): Promise<MediaUploadResult> {
  const isVideo = file.type.startsWith("video/");
  const detectedType: "image" | "video" = isVideo ? "video" : "image";
  const base = getApiBase();
  const token = getAccessToken();

  if (base && token) {
    const send = async (authToken: string) => {
      const form = new FormData();
      form.append("file", file);
      return fetch(`${base}/api/media/upload/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        body: form,
      });
    };

    try {
      let res = await send(token);
      if (res.status === 401 && getRefreshToken()) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          res = await send(refreshed);
        }
      }
      if (res.ok) {
        const data = (await res.json()) as {
          url: string;
          media_type: "image" | "video";
        };
        return { url: data.url, media_type: data.media_type, source: "api" };
      }
      const errBody = await res.json().catch(() => ({}));
      if (res.status === 400 && errBody?.error) {
        return {
          url: "",
          media_type: detectedType,
          source: "local",
          error: String(errBody.error),
        };
      }
    } catch {
      // Fall through to local preview fallback
    }
  }

  if (isVideo || file.size > 4 * 1024 * 1024) {
    return {
      url: URL.createObjectURL(file),
      media_type: detectedType,
      source: "local",
    };
  }
  const dataUrl = await readFileAsDataUrl(file);
  return { url: dataUrl, media_type: detectedType, source: "local" };
}
