"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

/**
 * Clipboard write with a self-clearing confirmation state.
 *
 * `navigator.clipboard` is undefined on insecure origins and the write can be
 * rejected outright, so the failure path is a real state the UI renders — not
 * a swallowed exception that leaves the button looking broken.
 */
export function useCopy(resetAfter = 2400) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setState("copied");
      } catch {
        setState("failed");
      }
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), resetAfter);
    },
    [resetAfter]
  );

  return { state, copy };
}
