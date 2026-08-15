"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";

/**
 * Lenis-driven inertial scrolling, mounted once at the root.
 * Disabled outright under `prefers-reduced-motion` — smoothing the scroll is
 * exactly the kind of motion that setting is asking us not to do.
 */
export default function SmoothScroll() {
  const reduced = usePrefersReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      /* Native scrolling on touch feels better than emulated inertia. */
      smoothWheel: true,
      syncTouch: false,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    /* Let anchor links and the command palette drive Lenis. */
    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.<HTMLAnchorElement>(
        'a[href^="#"]'
      );
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -96 });
    };

    document.addEventListener("click", onAnchorClick);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onAnchorClick);
      lenis.destroy();
    };
  }, [reduced]);

  /* Route changes must land at the top — Lenis keeps its own scroll state. */
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
