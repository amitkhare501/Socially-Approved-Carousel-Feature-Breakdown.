"use client";

import { useEffect, useRef, type RefObject } from "react";

type Options = {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
  enabled?: boolean;
};

export function useSwipe(
  targetRef: RefObject<HTMLElement | null>,
  { onSwipeLeft, onSwipeRight, threshold = 48, enabled = true }: Options,
) {
  const startX = useRef(0);
  const tracking = useRef(false);

  useEffect(() => {
    const node = targetRef.current;
    if (!node || !enabled) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      tracking.current = true;
      startX.current = event.clientX;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!tracking.current) return;
      tracking.current = false;
      const delta = event.clientX - startX.current;
      if (delta <= -threshold) onSwipeLeft?.();
      if (delta >= threshold) onSwipeRight?.();
    };

    node.addEventListener("pointerdown", onPointerDown);
    node.addEventListener("pointerup", onPointerUp);
    node.addEventListener("pointercancel", onPointerUp);

    return () => {
      node.removeEventListener("pointerdown", onPointerDown);
      node.removeEventListener("pointerup", onPointerUp);
      node.removeEventListener("pointercancel", onPointerUp);
    };
  }, [enabled, onSwipeLeft, onSwipeRight, targetRef, threshold]);
}
