"use client";

import { motion } from "framer-motion";
import Counter from "@/components/fx/Counter";
import type { Metric } from "@/content/resume";
import { EASE } from "@/lib/motion";

/**
 * A stat tile — the correct form for a single headline number.
 * (A one-bar bar chart would be the wrong answer here.)
 *
 * Value in the display face at large size, label in secondary ink, optional
 * detail line in muted ink. Text never wears a series color.
 */
export default function StatTile({
  metric,
  index = 0,
  size = "default",
  className = "",
}: {
  metric: Metric;
  index?: number;
  size?: "default" | "large" | "compact";
  className?: string;
}) {
  const valueSize =
    size === "large"
      ? "text-[clamp(2.6rem,5vw,3.8rem)]"
      : size === "compact"
        ? "text-3xl"
        : "text-[clamp(2rem,3.4vw,2.9rem)]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: EASE.outExpo }}
      whileHover={{ y: -4 }}
      className={`group edge-light glass relative overflow-hidden rounded-[20px] p-5 sm:p-6 ${className}`}
    >
      {/* Sparkline-ish accent bar. 4px rounded end, anchored to the baseline. */}
      <motion.div
        aria-hidden
        className="absolute left-0 top-0 h-[3px] rounded-r-[4px]"
        style={{ background: "var(--color-series-1)" }}
        initial={{ width: 0 }}
        whileInView={{ width: "38%" }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.15 + index * 0.07, ease: EASE.outExpo }}
      />

      <div
        className={`${valueSize} font-display font-semibold leading-none tracking-tight text-ink`}
      >
        <Counter
          value={metric.value}
          prefix={metric.prefix}
          suffix={metric.suffix}
          decimals={metric.decimals ?? 0}
        />
      </div>

      <div className="mt-3 text-sm font-medium leading-snug text-ink-2">
        {metric.label}
      </div>

      {metric.detail && (
        <div className="mt-1.5 text-xs leading-snug text-ink-3">{metric.detail}</div>
      )}

      {/* Hover bloom */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-12 -right-8 h-32 w-32 rounded-full bg-neon/0 blur-2xl transition-colors duration-500 group-hover:bg-neon/20"
      />
    </motion.div>
  );
}
