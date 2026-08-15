"use client";

import { motion } from "framer-motion";
import Counter from "@/components/fx/Counter";
import type { Metric } from "@/content/resume";
import { EASE } from "@/lib/motion";

/**
 * The in-card cousin of `StatTile`: same stat-tile form (figure → label →
 * detail, plus one thin series-1 accent), tuned to sit inside a timeline card
 * at roughly half a column wide.
 *
 * A single number is a stat tile, not a chart — no axis, no one-bar bar chart.
 * The accent rule is decoration and encodes nothing, which is why it is a
 * fixed width rather than proportional to the value.
 */
export default function MetricTile({
  metric,
  index = 0,
}: {
  metric: Metric;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: EASE.outExpo }}
      className="relative overflow-hidden rounded-[14px] bg-surface-soft/90 p-3.5 ring-1 ring-violet-200/70"
    >
      <motion.span
        aria-hidden
        className="absolute left-0 top-0 h-[3px] rounded-r-full bg-series-1"
        initial={{ width: 0 }}
        whileInView={{ width: "42%" }}
        viewport={{ once: true }}
        transition={{ duration: 0.85, delay: 0.14 + index * 0.06, ease: EASE.outExpo }}
      />

      <div className="mt-1 font-display text-[clamp(1.5rem,2.6vw,2.05rem)] font-semibold leading-none tracking-tight text-ink">
        <Counter
          value={metric.value}
          prefix={metric.prefix}
          suffix={metric.suffix}
          decimals={metric.decimals ?? 0}
        />
      </div>

      <div className="mt-2.5 font-mono text-[10px] uppercase leading-tight tracking-[0.13em] text-ink-3">
        {metric.label}
      </div>

      {metric.detail && (
        <div className="mt-1.5 text-[11px] leading-snug text-ink-4">{metric.detail}</div>
      )}
    </motion.div>
  );
}
