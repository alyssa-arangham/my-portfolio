"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SPRING } from "@/lib/motion";

/**
 * Wraps a target so it leans toward the pointer while hovered, then springs
 * home on exit. Pair with `data-magnetic` (added here) so the custom cursor
 * snaps to the same element.
 */
export default function Magnetic({
  children,
  strength = 0.32,
  className = "",
  /** How hard the *cursor* is pulled in, 0–1. Read by CustomCursor. */
  cursorPull = 0.35,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
  cursorPull?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING.magnetic);
  const sy = useSpring(y, SPRING.magnetic);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      data-magnetic
      data-magnetic-cursor={cursorPull}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x: sx, y: sy }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
