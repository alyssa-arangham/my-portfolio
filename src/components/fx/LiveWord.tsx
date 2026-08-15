"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";

/**
 * An inline keyword that is *alive*: on hover the letters lift in sequence,
 * a gradient sweeps through, an underline draws itself, and an optional gloss
 * surfaces above it.
 *
 * Used for the phrases that carry the site's meaning — "Machine Learning",
 * "Generative AI", "NLP", "MLOps" and friends.
 */
export default function LiveWord({
  children,
  gloss,
  className = "",
}: {
  children: string;
  /** Short expansion shown in a floating chip on hover. */
  gloss?: string;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const chars = Array.from(children);

  return (
    <span
      ref={ref}
      data-cursor="text"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={`relative inline-block cursor-default align-baseline ${className}`}
    >
      <span className="sr-only-abs">{children}</span>

      <span aria-hidden className="relative inline-block">
        {chars.map((char, i) => (
          <motion.span
            key={i}
            className="inline-block will-change-transform"
            animate={
              hovered
                ? { y: -5, scale: 1.06, color: "var(--color-violet-700)" }
                : { y: 0, scale: 1, color: "inherit" }
            }
            transition={{
              duration: 0.42,
              ease: EASE.outExpo,
              delay: hovered ? i * 0.022 : (chars.length - i) * 0.012,
            }}
          >
            {char === " " ? " " : char}
          </motion.span>
        ))}

        {/* Underline draws left→right, retracts right→left. */}
        <motion.span
          className="absolute -bottom-0.5 left-0 h-[2px] rounded-full"
          style={{
            background:
              "linear-gradient(90deg, var(--color-violet-600), var(--color-neon))",
            boxShadow: "0 0 10px rgba(168,85,247,0.6)",
          }}
          initial={{ width: "0%" }}
          animate={{ width: hovered ? "100%" : "0%" }}
          transition={{ duration: 0.5, ease: EASE.outExpo }}
        />

        {/* Soft bloom behind the word. */}
        <motion.span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-md"
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.4 }}
          style={{
            background:
              "radial-gradient(60% 120% at 50% 60%, rgba(168,85,247,0.16), transparent 70%)",
            filter: "blur(6px)",
          }}
        />
      </span>

      <AnimatePresence>
        {hovered && gloss && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.94, x: "-50%" }}
            animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, y: 4, scale: 0.96, x: "-50%" }}
            transition={{ duration: 0.3, ease: EASE.outExpo }}
            className="glass-strong pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-30 w-max max-w-[16rem] rounded-xl px-3 py-2 text-left font-sans text-xs font-normal not-italic leading-snug tracking-normal text-ink-2"
          >
            {gloss}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/**
 * Splits a sentence and wraps any occurrence of the given phrases in
 * <LiveWord>, so long-form copy stays readable in source.
 */
export function LiveCopy({
  text,
  phrases,
  glossary = {},
  className = "",
}: {
  text: string;
  phrases: readonly string[];
  glossary?: Record<string, string>;
  className?: string;
}) {
  /* Longest-first so "Production ML" wins over "ML". */
  const ordered = [...phrases].sort((a, b) => b.length - a.length);
  const escaped = ordered.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(${escaped.join("|")})`, "g");

  const parts = text.split(pattern);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        const match = ordered.find((p) => p === part);
        if (!match) return <span key={i}>{part}</span>;
        return (
          <LiveWord key={i} gloss={glossary[match]}>
            {part}
          </LiveWord>
        );
      })}
    </span>
  );
}

/** Convenience wrapper so pages can drop in prose without prop noise. */
export function LiveParagraph({
  children,
  phrases,
  glossary,
  className = "",
}: {
  children: string;
  phrases: readonly string[];
  glossary?: Record<string, string>;
  className?: string;
}): ReactNode {
  return (
    <p className={className}>
      <LiveCopy text={children} phrases={phrases} glossary={glossary} />
    </p>
  );
}
