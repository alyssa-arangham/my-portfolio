"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { EASE } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";

/**
 * The method section: an ordered list where the order is load-bearing.
 *
 * Built here rather than with <RevealGroup> because that component renders
 * divs, and a numbered method should be a real <ol> — the sequence has to
 * survive with styles off and in a screen reader.
 */
export default function ApproachSteps({ steps }: { steps: string[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-12% 0px" });
  const reduced = usePrefersReducedMotion();
  const shown = reduced || inView;

  return (
    <ol ref={ref} className="relative mt-5 space-y-5">
      {/* The spine, drawn top-down as the steps land. */}
      <motion.span
        aria-hidden
        className="absolute left-[13px] top-2 w-px origin-top bg-gradient-to-b from-violet-400 via-violet-300 to-transparent"
        style={{ bottom: "0.5rem" }}
        initial={{ scaleY: reduced ? 1 : 0 }}
        animate={{ scaleY: shown ? 1 : 0 }}
        transition={{ duration: 1, ease: EASE.outExpo }}
      />

      {steps.map((step, i) => (
        <motion.li
          key={step}
          className="relative flex gap-4 pl-0"
          initial={reduced ? false : { opacity: 0, y: 16, filter: "blur(5px)" }}
          animate={
            shown
              ? { opacity: 1, y: 0, filter: "blur(0px)" }
              : { opacity: 0, y: 16, filter: "blur(5px)" }
          }
          transition={{
            duration: 0.6,
            delay: reduced ? 0 : 0.1 + i * 0.11,
            ease: EASE.outExpo,
          }}
        >
          <span className="glass relative z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-medium text-violet-700">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="pt-[3px] text-[15px] leading-relaxed text-ink-2">
            {step}
          </span>
        </motion.li>
      ))}
    </ol>
  );
}
