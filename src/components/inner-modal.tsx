"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CommentPanel } from "@/components/comment-panel";
import { ShareDialog } from "@/components/share-dialog";
import { SmartVideo } from "@/components/smart-video";
import { Button } from "@/components/ui/button";
import { useSwipe } from "@/hooks/use-swipe";
import { postLike } from "@/lib/client";
import type { SocialVideo } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type InnerModalProps = {
  videos: SocialVideo[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onVideosChange: (updater: (videos: SocialVideo[]) => SocialVideo[]) => void;
};

export function InnerModal({
  videos,
  index,
  onIndexChange,
  onClose,
  onVideosChange,
}: InnerModalProps) {
  const current = videos[index];
  const stageRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState({
    videoId: current?.id ?? "",
    current: 0,
    duration: 0,
  });
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const swipeConsumed = useRef(false);

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= videos.length) return;
      onIndexChange(next);
      setPlaying(true);
      setProgress({ videoId: videos[next]?.id ?? "", current: 0, duration: 0 });
    },
    [onIndexChange, videos],
  );

  const goPrev = useCallback(() => go(index - 1), [go, index]);
  const goNext = useCallback(() => go(index + 1), [go, index]);

  useSwipe(stageRef, {
    onSwipeLeft: () => {
      swipeConsumed.current = true;
      goNext();
    },
    onSwipeRight: () => {
      swipeConsumed.current = true;
      goPrev();
    },
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((value) => !value);
      }
      if (event.key.toLowerCase() === "m") setMuted((value) => !value);
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [goNext, goPrev, onClose]);

  if (current && progress.videoId !== current.id) {
    setProgress({ videoId: current.id, current: 0, duration: 0 });
  }

  if (!current) return null;

  const visible = [
    index > 0 ? videos[index - 1] : null,
    current,
    index < videos.length - 1 ? videos[index + 1] : null,
  ];

  const toggleLike = async () => {
    if (likePending) return;
    setLikePending(true);
    const previous = current;
    onVideosChange((list) =>
      list.map((video) =>
        video.id === current.id
          ? {
              ...video,
              likedByMe: !video.likedByMe,
              likes: video.likes + (video.likedByMe ? -1 : 1),
            }
          : video,
      ),
    );
    try {
      const result = await postLike(current.id);
      onVideosChange((list) =>
        list.map((video) =>
          video.id === result.videoId
            ? { ...video, likes: result.likes, likedByMe: result.liked }
            : video,
        ),
      );
    } catch {
      onVideosChange((list) =>
        list.map((video) => (video.id === previous.id ? previous : video)),
      );
      toast.error("Could not update like.");
    } finally {
      setLikePending(false);
    }
  };

  const percent =
    progress.duration > 0 ? (progress.current / progress.duration) * 100 : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Socially approved video"
      className="fixed inset-0 z-50 flex flex-col bg-black/88 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <div>
          <p className="text-xs tracking-[0.2em] text-white/60 uppercase">
            Socially Approved
          </p>
          <p className="text-sm">
            {index + 1} / {videos.length}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close"
          className="text-white hover:bg-white/10 hover:text-white"
          onClick={onClose}
        >
          <X />
        </Button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center gap-3 px-2 pb-4 sm:px-8">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous video"
          disabled={index === 0}
          className="hidden size-11 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 sm:inline-flex"
          onClick={goPrev}
        >
          <ChevronLeft />
        </Button>

        <div
          ref={stageRef}
          className="flex min-h-0 w-full max-w-6xl items-center justify-center gap-3 touch-pan-y"
        >
          {visible.map((video, slot) => {
            const isCenter = slot === 1;
            if (!video) {
              return (
                <div
                  key={`empty-${slot}`}
                  className="hidden h-[70vh] w-[18%] max-w-[220px] lg:block"
                />
              );
            }
            return (
              <div
                key={video.id}
                data-primary={isCenter ? "true" : undefined}
                onClick={() => {
                  if (swipeConsumed.current) {
                    swipeConsumed.current = false;
                    return;
                  }
                  if (isCenter) setPlaying((value) => !value);
                  else go(index + (slot - 1));
                }}
                className={cn(
                  "relative cursor-pointer overflow-hidden rounded-3xl bg-zinc-900 shadow-2xl ring-1 ring-white/10 transition-all",
                  isCenter
                    ? "aspect-[9/16] h-[min(78vh,720px)] w-auto max-w-[min(92vw,380px)]"
                    : "hidden h-[62vh] w-[18%] max-w-[220px] opacity-50 hover:opacity-80 lg:block",
                )}
              >
                <SmartVideo
                  src={video.url}
                  poster={video.poster}
                  title={video.title}
                  mounted
                  playing={isCenter && playing}
                  muted={!isCenter || muted}
                  loop={false}
                  onEnded={() => {
                    if (isCenter) goNext();
                  }}
                  onProgress={(currentTime, duration) => {
                    if (isCenter) {
                      setProgress({
                        videoId: video.id,
                        current: currentTime,
                        duration,
                      });
                    }
                  }}
                />
                {isCenter && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between">
                    <div className="flex justify-end p-3">
                      <span className="rounded-full bg-black/45 px-2 py-1 text-[11px] text-white">
                        @{video.handle}
                      </span>
                    </div>
                    {!playing && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="rounded-full bg-black/50 p-4 text-white">
                          <Play className="size-8 fill-current" />
                        </span>
                      </div>
                    )}
                    <div className="bg-linear-to-t from-black/80 via-black/35 to-transparent p-4 text-left text-white">
                      <p className="text-sm font-medium">{video.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-white/75">
                        {video.description}
                      </p>
                      <p className="mt-2 text-[11px] tracking-wide text-white/60 uppercase">
                        {video.product}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="hidden w-12 shrink-0 flex-col items-center gap-3 self-center sm:flex">
          <ActionButton
            label={current.likedByMe ? "Unlike" : "Like"}
            onClick={toggleLike}
            active={current.likedByMe}
          >
            <Heart className={cn(current.likedByMe && "fill-current")} />
          </ActionButton>
          <span className="-mt-2 text-xs text-white/80">
            {current.likes.toLocaleString()}
          </span>
          <ActionButton
            label="Comments"
            onClick={() => setCommentsOpen((value) => !value)}
            active={commentsOpen}
          >
            <MessageCircle />
          </ActionButton>
          <span className="-mt-2 text-xs text-white/80">
            {current.comments.length}
          </span>
          <ActionButton label="Share" onClick={() => setShareOpen(true)}>
            <Share2 />
          </ActionButton>
          <span className="-mt-2 text-xs text-white/80">
            {current.shares.toLocaleString()}
          </span>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Next video"
          disabled={index === videos.length - 1}
          className="hidden size-11 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 sm:inline-flex"
          onClick={goNext}
        >
          <ChevronRight />
        </Button>

        {commentsOpen && (
          <aside className="absolute inset-y-0 right-0 z-20 w-full max-w-sm border-l border-white/10 bg-zinc-950/95 p-4 sm:static sm:h-[min(78vh,720px)] sm:rounded-2xl sm:border">
            <div className="mb-3 flex items-center justify-between sm:hidden">
              <p className="text-sm font-medium text-white">Comments</p>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-white"
                onClick={() => setCommentsOpen(false)}
              >
                <X />
              </Button>
            </div>
            <CommentPanel
              video={current}
              onComment={(videoId, comment) => {
                onVideosChange((list) =>
                  list.map((video) =>
                    video.id === videoId
                      ? { ...video, comments: [comment, ...video.comments] }
                      : video,
                  ),
                );
              }}
            />
          </aside>
        )}
      </div>

      <div className="space-y-3 px-4 pb-5 sm:px-10">
        <button
          type="button"
          aria-label="Seek video"
          className="block h-1.5 w-full overflow-hidden rounded-full bg-white/20"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const ratio = (event.clientX - rect.left) / rect.width;
            const videoEl = stageRef.current?.querySelector<HTMLVideoElement>(
              '[data-primary="true"] video',
            );
            if (videoEl && progress.duration) {
              videoEl.currentTime = ratio * progress.duration;
            }
          }}
        >
          <span
            className="block h-full rounded-full bg-white"
            style={{ width: `${percent}%` }}
          />
        </button>
        <div className="flex items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10 hover:text-white"
              onClick={() => setPlaying((value) => !value)}
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10 hover:text-white"
              onClick={() => setMuted((value) => !value)}
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </Button>
            <span className="text-xs text-white/70">
              {formatTime(progress.current)} / {formatTime(progress.duration)}
            </span>
          </div>
          <div className="flex items-center gap-1 sm:hidden">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "text-white hover:bg-white/10",
                current.likedByMe && "text-rose-400",
              )}
              onClick={toggleLike}
              aria-label="Like"
            >
              <Heart className={cn(current.likedByMe && "fill-current")} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={() => setCommentsOpen(true)}
              aria-label="Comments"
            >
              <MessageCircle />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={() => setShareOpen(true)}
              aria-label="Share"
            >
              <Share2 />
            </Button>
          </div>
        </div>
      </div>

      <ShareDialog
        video={current}
        open={shareOpen}
        onOpenChange={setShareOpen}
        onShared={(videoId, shares) => {
          onVideosChange((list) =>
            list.map((video) =>
              video.id === videoId ? { ...video, shares } : video,
            ),
          );
        }}
      />
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  children,
  active,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "size-11 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white",
        active && "bg-white text-black hover:bg-white hover:text-black",
      )}
    >
      {children}
    </Button>
  );
}

function formatTime(seconds: number) {
  if (!seconds || Number.isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
