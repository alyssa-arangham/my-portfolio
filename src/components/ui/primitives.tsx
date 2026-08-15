"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";

/* -------------------------------------------------------------------------- */
/*  Layout                                                                    */
/* -------------------------------------------------------------------------- */

export function Container({
  children,
  className = "",
  size = "default",
}: {
  children: ReactNode;
  className?: string;
  size?: "default" | "wide" | "narrow";
}) {
  const max =
    size === "wide" ? "max-w-[88rem]" : size === "narrow" ? "max-w-3xl" : "max-w-6xl";
  return (
    <div className={`mx-auto w-full ${max} px-5 sm:px-8 ${className}`}>{children}</div>
  );
}

export function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`relative py-20 sm:py-28 ${className}`}>
      {children}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Surfaces                                                                  */
/* -------------------------------------------------------------------------- */

export function GlassCard({
  children,
  className = "",
  strong = false,
  glow = false,
}: {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  glow?: boolean;
}) {
  return (
    <div
      className={`edge-light relative overflow-hidden rounded-[20px] ${
        strong ? "glass-strong" : "glass"
      } ${glow ? "glow-violet" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Chips & labels                                                            */
/* -------------------------------------------------------------------------- */

export function Chip({
  children,
  className = "",
  tone = "violet",
}: {
  children: ReactNode;
  className?: string;
  tone?: "violet" | "neutral" | "outline";
}) {
  const tones = {
    violet: "bg-violet-100/80 text-violet-800 ring-1 ring-violet-200",
    neutral: "bg-canvas-3/70 text-ink-2 ring-1 ring-violet-200/60",
    outline: "bg-white/60 text-ink-2 ring-1 ring-violet-200",
  } as const;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-[11px] font-medium tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** A tech-stack chip that lifts and glows on hover. */
export function TechChip({ children, index = 0 }: { children: ReactNode; index?: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.04, ease: EASE.outExpo }}
      whileHover={{ y: -3, scale: 1.04 }}
      className="inline-flex cursor-default items-center rounded-lg bg-white/70 px-2.5 py-1 font-mono text-[11px] text-ink-2 ring-1 ring-violet-200/80 backdrop-blur transition-shadow hover:shadow-[0_6px_18px_-6px_rgba(124,58,237,0.45)] hover:ring-violet-400"
    >
      {children}
    </motion.span>
  );
}

export function EyebrowLabel({
  index,
  children,
}: {
  index?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {index && (
        <span className="font-mono text-[11px] font-medium text-violet-500">
          {index}
        </span>
      )}
      <span className="h-px w-8 bg-gradient-to-r from-violet-400 to-transparent" />
      <span className="label-mono">{children}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Misc                                                                      */
/* -------------------------------------------------------------------------- */

/** Thin animated rule used between major blocks. */
export function GradientRule({ className = "" }: { className?: string }) {
  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1, ease: EASE.outExpo }}
      className={`h-px origin-left bg-gradient-to-r from-violet-300 via-violet-200 to-transparent ${className}`}
    />
  );
}
