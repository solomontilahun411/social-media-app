import { Post, User } from "@/types";
import { mockPosts, mockUsers } from "./mockData";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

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

export async function fetchFeedPosts(): Promise<{ posts: Post[]; source: "api" | "mock" }> {
  const remote = await apiFetch<{ results?: Post[] } | Post[]>("/api/posts/");
  if (remote) {
    const list = Array.isArray(remote) ? remote : remote.results;
    if (Array.isArray(list) && list.length > 0) {
      return { posts: list, source: "api" };
    }
  }
  return { posts: mockPosts, source: "mock" };
}

export async function searchUsers(query: string): Promise<User[]> {
  if (!query.trim()) return mockUsers;
  const remote = await apiFetch<User[]>(
    `/api/users/search/?q=${encodeURIComponent(query)}`
  );
  if (Array.isArray(remote)) return remote;

  const q = query.toLowerCase();
  return mockUsers.filter(
    (u) =>
      u.username.toLowerCase().includes(q) ||
      `${u.first_name} ${u.last_name}`.toLowerCase().includes(q)
  );
}
