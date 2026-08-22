"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmartVideo } from "@/components/smart-video";
import { useActiveVideoWindow } from "@/hooks/use-active-video-window";
import type { SocialVideo } from "@/lib/types";
import { cn } from "@/lib/utils";

type OuterCarouselProps = {
  videos: SocialVideo[];
  muted: boolean;
  onToggleMute: () => void;
  onOpen: (index: number) => void;
  enabled: boolean;
};

export function OuterCarousel({
  videos,
  muted,
  onToggleMute,
  onOpen,
  enabled,
}: OuterCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeIds = useActiveVideoWindow(
    scrollerRef,
    enabled,
    8,
    videos.slice(0, 8).map((video) => video.id),
  );

  const scrollByCards = (direction: -1 | 1) => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * 240, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Previous videos"
        className="absolute top-1/2 left-2 z-20 hidden size-10 -translate-y-1/2 rounded-full bg-white/90 shadow-md sm:inline-flex"
        onClick={() => scrollByCards(-1)}
      >
        <ChevronLeft />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Next videos"
        className="absolute top-1/2 right-2 z-20 hidden size-10 -translate-y-1/2 rounded-full bg-white/90 shadow-md sm:inline-flex"
        onClick={() => scrollByCards(1)}
      >
        <ChevronRight />
      </Button>

      <div
        ref={scrollerRef}
        className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-2 sm:gap-4 sm:px-12"
      >
        {videos.map((video, index) => {
          const mounted = enabled && activeIds.has(video.id);
          return (
            <article
              key={video.id}
              data-video-id={video.id}
              className="w-[156px] shrink-0 snap-start sm:w-[180px]"
            >
              <button
                type="button"
                onClick={() => onOpen(index)}
                className="group relative block aspect-[9/16] w-full overflow-hidden rounded-2xl bg-zinc-900 text-left shadow-sm ring-1 ring-black/5"
              >
                <SmartVideo
                  src={video.url}
                  poster={video.poster}
                  title={video.title}
                  mounted={mounted}
                  playing={mounted}
                  muted={muted}
                />
                <div className="absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-black/80 via-black/30 to-transparent p-3">
                  <p className="truncate text-xs font-medium text-white">
                    @{video.handle}
                  </p>
                  <p className="truncate text-[11px] text-white/80">
                    {video.likes.toLocaleString()} likes
                  </p>
                </div>
                <span
                  className={cn(
                    "absolute top-2 right-2 z-10 rounded-full bg-black/45 p-1.5 text-white",
                    mounted ? "opacity-100" : "opacity-70",
                  )}
                >
                  {muted ? (
                    <VolumeX className="size-3.5" />
                  ) : (
                    <Volume2 className="size-3.5" />
                  )}
                </span>
              </button>
            </article>
          );
        })}
      </div>

      <div className="mt-3 flex justify-center sm:hidden">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleMute}
          className="text-muted-foreground"
        >
          {muted ? <VolumeX /> : <Volume2 />}
          {muted ? "Unmute previews" : "Mute previews"}
        </Button>
      </div>
    </div>
  );
}
