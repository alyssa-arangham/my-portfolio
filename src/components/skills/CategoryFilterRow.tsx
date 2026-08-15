"use client";

import { motion } from "framer-motion";
import { totalSkillCount } from "@/content/resume";
import { clusters } from "./skillGraph";

/**
 * The domain filter. Hover previews a cluster's emphasis; click locks focus and
 * re-lays the constellation around that cluster.
 *
 * These are the keyboard-accessible controls for the graph — the SVG itself is
 * aria-hidden, so every state it can be in is reachable from here.
 */
export default function CategoryFilterRow({
  selected,
  onSelect,
  onHover,
  className = "",
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Focus the constellation on a domain"
      className={`flex flex-wrap items-center gap-2 ${className}`}
      onPointerLeave={() => onHover(null)}
    >
      <FilterButton
        active={selected === null}
        count={totalSkillCount}
        label="All domains"
        onClick={() => onSelect(null)}
        onHover={() => onHover(null)}
      />

      {clusters.map((cluster) => (
        <FilterButton
          key={cluster.id}
          active={selected === cluster.id}
          count={cluster.count}
          label={cluster.label}
          onClick={() => onSelect(selected === cluster.id ? null : cluster.id)}
          onHover={() => onHover(cluster.id)}
        />
      ))}
    </div>
  );
}

function FilterButton({
  active,
  label,
  count,
  onClick,
  onHover,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
  onHover: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      onPointerEnter={onHover}
      onFocus={onHover}
      className="relative isolate rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200"
    >
      {active && (
        /* A single shared pill that slides between options. No Tailwind
           transform on this element — framer owns its transform. */
        <motion.span
          layoutId="domain-filter-pill"
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-violet-700 shadow-[0_8px_22px_-8px_rgba(109,40,217,0.7)]"
          transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.8 }}
        />
      )}
      <span
        className={`inline-flex items-center gap-2 ${
          active ? "text-white" : "text-ink-2"
        }`}
      >
        <span>{label}</span>
        <span
          className={`font-mono text-[10.5px] tabular ${
            active ? "text-violet-200" : "text-ink-4"
          }`}
        >
          {count}
        </span>
      </span>
      {!active && (
        <span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-white/60 ring-1 ring-violet-200/80 transition-colors duration-200 hover:bg-white"
        />
      )}
    </button>
  );
}
