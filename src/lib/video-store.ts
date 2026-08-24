import { randomUUID } from "node:crypto";
import catalog from "@/data/videos.json";
import type { SocialVideo, VideoComment } from "@/lib/types";

type Store = {
  videos: Map<string, SocialVideo>;
  likedBy: Map<string, Set<string>>;
  shares: { videoId: string; platform: string; userKey: string; at: string }[];
};

function seedStore(): Store {
  const videos = new Map<string, SocialVideo>();
  for (const video of catalog.videos as SocialVideo[]) {
    videos.set(video.id, {
      ...video,
      comments: video.comments.map((comment) => ({ ...comment })),
    });
  }
  return {
    videos,
    likedBy: new Map(),
    shares: [],
  };
}

const globalStore = globalThis as typeof globalThis & { __rivetVideoStore?: Store };

function getStore(): Store {
  const expectedUrl = (catalog.videos[0] as SocialVideo | undefined)?.url;
  const existing = globalStore.__rivetVideoStore;
  if (existing && existing.videos.get("vid-01")?.url === expectedUrl) {
    return existing;
  }
  const seeded = seedStore();
  globalStore.__rivetVideoStore = seeded;
  return seeded;
}

export function listVideos(userKey?: string): SocialVideo[] {
  const store = getStore();
  return [...store.videos.values()].map((video) => ({
    ...video,
    comments: [...video.comments],
    likedByMe: userKey
      ? Boolean(store.likedBy.get(video.id)?.has(userKey))
      : false,
  }));
}

export function getVideo(id: string): SocialVideo | undefined {
  const video = getStore().videos.get(id);
  return video ? { ...video, comments: [...video.comments] } : undefined;
}

export function toggleLike(videoId: string, userKey: string) {
  const store = getStore();
  const video = store.videos.get(videoId);
  if (!video) return null;

  let likers = store.likedBy.get(videoId);
  if (!likers) {
    likers = new Set();
    store.likedBy.set(videoId, likers);
  }

  const liked = likers.has(userKey);
  if (liked) {
    likers.delete(userKey);
    video.likes = Math.max(0, video.likes - 1);
  } else {
    likers.add(userKey);
    video.likes += 1;
  }

  return { videoId, likes: video.likes, liked: !liked };
}

export function trackShare(videoId: string, platform: string, userKey: string) {
  const store = getStore();
  const video = store.videos.get(videoId);
  if (!video) return null;

  video.shares += 1;
  store.shares.push({
    videoId,
    platform,
    userKey,
    at: new Date().toISOString(),
  });

  return { videoId, shares: video.shares, platform };
}

export function addComment(
  videoId: string,
  author: string,
  text: string,
): VideoComment | null {
  const store = getStore();
  const video = store.videos.get(videoId);
  if (!video) return null;

  const comment: VideoComment = {
    id: randomUUID(),
    author: author.trim() || "Guest",
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  video.comments = [comment, ...video.comments];
  return comment;
}

export function clientKeyFromRequest(request: Request, userId?: string) {
  if (userId?.trim()) return userId.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "127.0.0.1";
}
