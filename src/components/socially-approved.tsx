"use client";

import { useEffect, useMemo, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { InnerModal } from "@/components/inner-modal";
import { OuterCarousel } from "@/components/outer-carousel";
import { Button } from "@/components/ui/button";
import { fetchVideos, readLikedIds, writeLikedIds } from "@/lib/client";
import type { SocialVideo } from "@/lib/types";

type SociallyApprovedProps = {
  initialVideos: SocialVideo[];
  initialOpenIndex?: number | null;
};

export function SociallyApproved({
  initialVideos,
  initialOpenIndex = null,
}: SociallyApprovedProps) {
  const [videos, setVideos] = useState<SocialVideo[]>(initialVideos);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    initialVideos.length > 0 ? "ready" : "loading",
  );
  const [muted, setMuted] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(initialOpenIndex);

  const load = async (isRetry = false) => {
    if (isRetry) setStatus("loading");
    try {
      const data = await fetchVideos();
      const liked = new Set(readLikedIds());
      const nextVideos = data.videos.map((video) => ({
        ...video,
        likedByMe: video.likedByMe || liked.has(video.id),
      }));
      const deepLink = new URLSearchParams(window.location.search).get("v");
      const deepIndex = deepLink
        ? nextVideos.findIndex((video) => video.id === deepLink)
        : -1;
      setVideos(nextVideos);
      if (deepIndex >= 0) setOpenIndex(deepIndex);
      setStatus("ready");
    } catch {
      if (videos.length === 0) setStatus("error");
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchVideos()
      .then((data) => {
        if (cancelled) return;
        const liked = new Set(readLikedIds());
        const nextVideos = data.videos.map((video) => ({
          ...video,
          likedByMe: video.likedByMe || liked.has(video.id),
        }));
        setVideos(nextVideos);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled && initialVideos.length === 0) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [initialVideos.length]);

  useEffect(() => {
    writeLikedIds(videos.filter((video) => video.likedByMe).map((video) => video.id));
  }, [videos]);

  const activeCount = useMemo(() => {
    if (openIndex !== null) return 3;
    return Math.min(8, videos.length);
  }, [openIndex, videos.length]);

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.28em] text-zinc-500 uppercase">
              From the community
            </p>
            <h2 className="mt-2 font-heading text-3xl tracking-tight sm:text-5xl">
              Socially Approved
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600 sm:text-base">
              Real training days, real bottles. Preview {videos.length || 36}{" "}
              clips in a virtualized strip, then open the inner carousel for
              full playback, likes, comments, and shares.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMuted((value) => !value)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
              {muted ? "Unmute strip" : "Mute strip"}
            </Button>
            <p className="hidden text-xs text-zinc-500 sm:block">
              {activeCount} live video nodes
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {status === "loading" && (
          <div className="flex gap-3 overflow-hidden px-4 sm:px-12">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[9/16] w-[156px] shrink-0 animate-pulse rounded-2xl bg-zinc-200 sm:w-[180px]"
              />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="mx-auto max-w-6xl px-4">
            <div className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center">
              <p className="font-medium">The video feed could not be loaded.</p>
              <p className="mt-1 text-sm text-zinc-500">
                Check the dummy API and try again.
              </p>
              <Button className="mt-4" type="button" onClick={() => void load(true)}>
                Retry
              </Button>
            </div>
          </div>
        )}

        {status === "ready" && videos.length === 0 && (
          <div className="mx-auto max-w-6xl px-4">
            <div className="rounded-2xl border border-dashed p-8 text-center text-zinc-500">
              No social clips yet.
            </div>
          </div>
        )}

        {status === "ready" && videos.length > 0 && (
          <OuterCarousel
            videos={videos}
            muted={muted}
            onToggleMute={() => setMuted((value) => !value)}
            onOpen={setOpenIndex}
            enabled={openIndex === null}
          />
        )}
      </div>

      {openIndex !== null && videos[openIndex] && (
        <InnerModal
          videos={videos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          onVideosChange={setVideos}
        />
      )}
    </section>
  );
}
