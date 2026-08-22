"use client";

const CLIENT_KEY = "rivet-client-id";
const LIKED_KEY = "rivet-liked-videos";

export function getClientId() {
  if (typeof window === "undefined") return "anonymous";
  const existing = window.localStorage.getItem(CLIENT_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  window.localStorage.setItem(CLIENT_KEY, id);
  return id;
}

export function readLikedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LIKED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function writeLikedIds(ids: string[]) {
  window.localStorage.setItem(LIKED_KEY, JSON.stringify(ids));
}

export async function fetchVideos() {
  const userId = getClientId();
  const response = await fetch(`/videos?userId=${encodeURIComponent(userId)}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Could not load videos.");
  }
  return response.json() as Promise<{ videos: import("@/lib/types").SocialVideo[]; count: number }>;
}

export async function postLike(videoId: string) {
  const response = await fetch("/like", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, userId: getClientId() }),
  });
  if (!response.ok) {
    throw new Error("Could not update like.");
  }
  return response.json() as Promise<{
    ok: true;
    videoId: string;
    likes: number;
    liked: boolean;
  }>;
}

export async function postShare(videoId: string, platform: string) {
  const response = await fetch("/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, platform, userId: getClientId() }),
  });
  if (!response.ok) {
    throw new Error("Could not track share.");
  }
  return response.json() as Promise<{
    ok: true;
    videoId: string;
    shares: number;
    platform: string;
  }>;
}

export async function postComment(videoId: string, author: string, text: string) {
  const response = await fetch("/comment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, author, text }),
  });
  if (!response.ok) {
    throw new Error("Could not post comment.");
  }
  return response.json() as Promise<{
    ok: true;
    videoId: string;
    comment: import("@/lib/types").VideoComment;
  }>;
}

export function videoShareUrl(videoId: string) {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  url.searchParams.set("v", videoId);
  return url.toString();
}
