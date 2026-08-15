"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";

/**
 * A marker on the spine. Dormant (gray, small) until its entry has been
 * scrolled into view, then it takes the brand violet and a soft bloom — so the
 * spine reads as a record of how far you have travelled, not just decoration.
 *
 * The current role gets one slow ping ring. One, deliberately: a spine of four
 * pulsing dots would be noise, and a single live indicator is the signal.
 */
export default function TimelineNode({
  active,
  current,
  reduced,
  side,
}: {
  active: boolean;
  current: boolean;
  reduced: boolean;
  /** Which side the card sits on at lg — the connector points that way. */
  side: "left" | "right";
}) {
  return (
    <span className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center">
      {/* Hairline leader from the spine out to the card. Desktop only. */}
      <span
        aria-hidden
        className={`absolute top-1/2 hidden h-px w-11 lg:block ${
          side === "left"
            ? "right-full bg-gradient-to-l from-violet-300 to-transparent"
            : "left-full bg-gradient-to-r from-violet-300 to-transparent"
        }`}
      />

      {/* Opaque plate so the spine does not read through the marker. */}
      <span aria-hidden className="absolute inset-0 rounded-full bg-canvas" />

      {current && !reduced && (
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full border border-neon"
          animate={{ scale: [0.85, 1.8], opacity: [0.55, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      <motion.span
        aria-hidden
        className="relative h-2.5 w-2.5 rounded-full"
        initial={false}
        animate={
          active
            ? {
                backgroundColor: "var(--color-violet-700)",
                scale: 1,
                boxShadow:
                  "0 0 0 4px rgba(196,165,246,0.45), 0 0 18px 2px rgba(168,85,247,0.55)",
              }
            : {
                backgroundColor: "var(--color-muted-mark)",
                scale: 0.78,
                boxShadow:
                  "0 0 0 4px rgba(236,229,247,0.9), 0 0 0px 0px rgba(168,85,247,0)",
              }
        }
        transition={{ duration: 0.65, ease: EASE.outExpo }}
      />
    </span>
  );
}
