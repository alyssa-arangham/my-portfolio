"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE, VIEWPORT } from "@/lib/motion";

/**
 * The console furniture the whole AI Lab page is built from.
 *
 * Every block on this page opens the same way — index, mono label, a hairline
 * that draws itself across the remaining width, then the human-readable title.
 * Keeping that in one place is what makes the page read as a single instrument
 * rather than six unrelated sections.
 */

/* -------------------------------------------------------------------------- */
/*  Panel                                                                     */
/* -------------------------------------------------------------------------- */

export function LabPanel({
  index,
  label,
  title,
  aside,
  standfirst,
  children,
  className = "",
  id,
}: {
  /** Two-digit panel number, continuing the site's index rhythm. */
  index: string;
  label: string;
  title: string;
  /** Right-aligned mono readout in the header rule, e.g. "05 THREADS". */
  aside?: string;
  standfirst?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div id={id} className={className}>
      {/* --- Header rule --------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.6, ease: EASE.outExpo }}
        className="flex items-center gap-3"
      >
        <span className="font-mono text-[11px] font-medium text-violet-500">
          {index}
        </span>
        <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-violet-400" />
        <span className="label-mono whitespace-nowrap">{label}</span>

        <motion.span
          aria-hidden
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 1.1, delay: 0.1, ease: EASE.outExpo }}
          className="h-px flex-1 origin-left bg-gradient-to-r from-violet-300 via-violet-200 to-transparent"
        />

        {aside && (
          <span className="tabular hidden font-mono text-[11px] tracking-wide text-ink-4 sm:inline">
            {aside}
          </span>
        )}
      </motion.div>

      {/* --- Title + standfirst -------------------------------------------- */}
      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.7, delay: 0.06, ease: EASE.outExpo }}
        className="mt-6 max-w-3xl text-[clamp(1.65rem,3.2vw,2.5rem)] font-semibold leading-[1.08] text-ink"
      >
        {title}
      </motion.h2>

      {standfirst && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.7, delay: 0.14, ease: EASE.outExpo }}
          className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-2"
        >
          {standfirst}
        </motion.div>
      )}

      <div className="mt-10 sm:mt-12">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Readouts                                                                  */
/* -------------------------------------------------------------------------- */

/** A single instrument readout: quiet label stacked over a mono value. */
export function Readout({
  label,
  value,
  className = "",
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="label-mono text-[10px] text-ink-4">{label}</div>
      <div className="tabular mt-1 font-mono text-[13px] font-medium text-ink-2">
        {value}
      </div>
    </div>
  );
}

/**
 * A slow breathing dot. Reads as "instrument powered", not as an alert — the
 * cycle is long and the opacity range narrow so it never pulls focus. Under
 * reduced motion it settles to a plain lit dot; an infinite JS loop is exactly
 * what that preference is asking us not to run.
 */
export function StatusDot({ className = "" }: { className?: string }) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <span
        aria-hidden
        className={`inline-flex h-2 w-2 rounded-full bg-violet-500 ${className}`}
      />
    );
  }

  return (
    <span className={`relative inline-flex h-2 w-2 ${className}`}>
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full bg-violet-500"
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full bg-violet-400"
        animate={{ scale: [1, 2.4, 2.4], opacity: [0.5, 0, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeOut" }}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Shared helpers                                                            */
/* -------------------------------------------------------------------------- */

/** Formats a resume `Metric` into its display string, honouring decimals. */
export function formatMetric(metric: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const decimals = metric.decimals ?? 0;
  const n = metric.value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${metric.prefix ?? ""}${n}${metric.suffix ?? ""}`;
}
