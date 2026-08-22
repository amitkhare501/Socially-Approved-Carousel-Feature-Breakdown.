"use client";

import { useEffect, useState, type RefObject } from "react";

const EMPTY_IDS = new Set<string>();

export function useActiveVideoWindow(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  maxActive = 8,
  initialIds: string[] = [],
) {
  const [activeIds, setActiveIds] = useState<Set<string>>(
    () => new Set(initialIds.slice(0, maxActive)),
  );

  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    if (!root) return;

    const ratios = new Map<string, number>();

    const publish = () => {
      const next = new Set(
        [...ratios.entries()]
          .filter(([, ratio]) => ratio > 0)
          .sort((a, b) => b[1] - a[1])
          .slice(0, maxActive)
          .map(([id]) => id),
      );
      setActiveIds((current) => {
        if (current.size === next.size && [...next].every((id) => current.has(id))) {
          return current;
        }
        return next;
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.videoId;
          if (!id) continue;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        publish();
      },
      {
        root,
        threshold: [0, 0.15, 0.35, 0.55, 0.75, 1],
        rootMargin: "120px",
      },
    );

    const nodes = root.querySelectorAll<HTMLElement>("[data-video-id]");
    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [enabled, maxActive, rootRef]);

  return enabled ? activeIds : EMPTY_IDS;
}
