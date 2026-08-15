"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { SPRING } from "@/lib/motion";

/**
 * 3D tilt with a specular sheen that tracks the pointer.
 * The sheen is what sells the depth — tilt alone reads as a gimmick.
 */
export default function TiltCard({
  children,
  className = "",
  /** Max rotation in degrees. */
  max = 7,
  scale = 1.015,
  sheen = true,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  scale?: number;
  sheen?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  /* -0.5 … 0.5 across each axis. */
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const hovered = useMotionValue(0);

  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), SPRING.tilt);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), SPRING.tilt);
  const s = useSpring(useTransform(hovered, [0, 1], [1, scale]), SPRING.tilt);

  const sheenOpacity = useSpring(hovered, SPRING.tilt);
  /* Hoisted out of the JSX: this must run on every render, not only when
     `sheen` is true, or it becomes a conditional hook call. */
  const sheenBackground = useTransform<number, string>(
    [px, py],
    ([x, y]: number[]) =>
      `radial-gradient(360px circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(196,165,246,0.30), transparent 62%)`
  );

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={() => hovered.set(1)}
      onPointerLeave={() => {
        hovered.set(0);
        px.set(0);
        py.set(0);
      }}
      style={{ perspective: 1100 }}
      className={className}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          scale: s,
          transformStyle: "preserve-3d",
        }}
        className="relative h-full w-full"
      >
        {children}

        {sheen && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-plus-lighter"
            style={{ opacity: sheenOpacity, background: sheenBackground }}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
