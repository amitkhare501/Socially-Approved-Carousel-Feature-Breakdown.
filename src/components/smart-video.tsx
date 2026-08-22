"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type SmartVideoProps = {
  src: string;
  poster: string;
  title: string;
  mounted: boolean;
  playing: boolean;
  muted: boolean;
  loop?: boolean;
  className?: string;
  onProgress?: (current: number, duration: number) => void;
  onEnded?: () => void;
};

export function SmartVideo({
  src,
  poster,
  title,
  mounted,
  playing,
  muted,
  loop = true,
  className,
  onProgress,
  onEnded,
}: SmartVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !mounted) return;

    setStatus("loading");
    if (video.getAttribute("src") !== src) {
      video.src = src;
      video.load();
    }

    return () => {
      video.pause();
      video.removeAttribute("src");
    };
  }, [mounted, src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !mounted) return;
    video.muted = muted;
    if (playing) {
      const playPromise = video.play();
      playPromise?.catch(() => {
        setStatus((current) => (current === "error" ? current : "ready"));
      });
    } else {
      video.pause();
    }
  }, [mounted, muted, playing]);

  if (!mounted) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={poster}
        alt={title}
        loading="lazy"
        decoding="async"
        className={cn("size-full object-cover", className)}
      />
    );
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt=""
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity",
          status === "ready" ? "opacity-0" : "opacity-100",
        )}
      />
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        preload="metadata"
        loop={loop}
        muted={muted}
        onWaiting={() => setStatus("loading")}
        onLoadStart={() => setStatus("loading")}
        onCanPlay={() => setStatus("ready")}
        onPlaying={() => setStatus("ready")}
        onError={() => {
          if (videoRef.current?.getAttribute("src")) setStatus("error");
        }}
        onEnded={onEnded}
        onTimeUpdate={(event) => {
          const el = event.currentTarget;
          onProgress?.(el.currentTime, el.duration || 0);
        }}
        className={cn(
          "absolute inset-0 size-full object-cover",
          className,
        )}
      />
      {status === "loading" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/25">
          <Loader2 className="size-8 animate-spin text-white" />
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 px-4 text-center text-sm text-white">
          Video failed to load. Try another clip.
        </div>
      )}
    </>
  );
}
