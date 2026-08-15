"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE, VIEWPORT } from "@/lib/motion";

/**
 * Three small diagrams — one per capability card.
 *
 * They are motifs, not decoration: each one draws the actual shape of the work
 * (a scheduled pipeline, attention between tokens, treated vs. control). Colours
 * come from the data-viz tokens, and the only looping motion is
 * `animate-dash-flow`, which globals.css disables under reduced motion. The
 * one-shot path draws are guarded explicitly.
 */

const VIEW = "0 0 172 72";
/* Width-driven: the viewBox aspect sets the height, so the motif grows with the
   card instead of floating at a fixed 72px in the middle of a wide column. */
const CLASS = "block w-full overflow-visible";

/* -------------------------------------------------------------------------- */

/** Ingest → orchestrate → register: the production ML loop. */
export function PipelineMotif() {
  const stations = [
    { x: 20, label: "SPARK", fill: "var(--color-ord-2)" },
    { x: 86, label: "AIRFLOW", fill: "var(--color-ord-3)" },
    { x: 152, label: "MLFLOW", fill: "var(--color-ord-5)" },
  ];

  return (
    <svg viewBox={VIEW} className={CLASS} aria-hidden focusable="false">
      <line
        x1="20"
        y1="30"
        x2="152"
        y2="30"
        stroke="var(--color-grid)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="30"
        x2="152"
        y2="30"
        stroke="var(--color-ord-3)"
        strokeWidth="2"
        strokeDasharray="4 10"
        strokeLinecap="round"
        className="animate-dash-flow"
      />

      {stations.map((s) => (
        <g key={s.label}>
          <circle
            cx={s.x}
            cy={30}
            r="8"
            fill="var(--color-surface)"
            stroke={s.fill}
            strokeWidth="2"
          />
          <circle cx={s.x} cy={30} r="3" fill={s.fill} />
          <text
            x={s.x}
            y={56}
            textAnchor="middle"
            fontSize="7.5"
            letterSpacing="0.1em"
            fill="var(--color-ink-3)"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {s.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */

/** Tokens on two rows, weighted attention arcs between them. */
export function AttentionMotif() {
  const cols = [0, 1, 2, 3, 4].map((i) => 22 + i * 32);
  /* from, to, weight — a plausible-looking, deliberately sparse attention map. */
  const arcs: [number, number, number][] = [
    [0, 1, 0.5],
    [1, 1, 0.85],
    [2, 0, 0.3],
    [2, 3, 0.7],
    [3, 4, 0.95],
    [4, 2, 0.4],
  ];

  return (
    <svg viewBox={VIEW} className={CLASS} aria-hidden focusable="false">
      {arcs.map(([from, to, weight], i) => (
        <path
          key={i}
          d={`M ${cols[from]} 22 C ${cols[from]} 40, ${cols[to]} 32, ${cols[to]} 50`}
          fill="none"
          stroke="var(--color-ord-3)"
          strokeOpacity={0.25 + weight * 0.55}
          strokeWidth={0.8 + weight * 1.6}
          strokeLinecap="round"
          strokeDasharray={i % 2 === 0 ? "3 9" : undefined}
          className={i % 2 === 0 ? "animate-dash-flow" : undefined}
        />
      ))}

      {cols.map((x, i) => (
        <g key={x}>
          <rect
            x={x - 11}
            y={8}
            width="22"
            height="12"
            rx="3"
            fill="var(--color-ord-1)"
            fillOpacity={0.55}
          />
          <rect
            x={x - 11}
            y={52}
            width="22"
            height="12"
            rx="3"
            fill={i === 3 ? "var(--color-ord-4)" : "var(--color-ord-2)"}
            fillOpacity={i === 3 ? 0.95 : 0.5}
          />
        </g>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */

const TREATED = "M 12 60 C 44 57, 74 34, 118 16";
const CONTROL = "M 12 60 C 44 59, 74 50, 118 40";
/** Treated curve out, control curve back — closes the incremental-lift area. */
const GAP_AREA =
  "M 12 60 C 44 57, 74 34, 118 16 L 118 40 C 74 50, 44 59, 12 60 Z";

/** Two cumulative-response curves; the shaded gap is the incremental lift. */
export function UpliftMotif() {
  const reduced = usePrefersReducedMotion();

  /* One shape for both branches — under reduced motion the path simply starts
     fully drawn and the transition has no duration. */
  const draw = (delay: number) => ({
    initial: { pathLength: reduced ? 1 : 0 },
    whileInView: { pathLength: 1 },
    viewport: VIEWPORT,
    transition: {
      duration: reduced ? 0 : 1.3,
      delay: reduced ? 0 : delay,
      ease: EASE.outExpo,
    },
  });

  return (
    <svg viewBox={VIEW} className={CLASS} aria-hidden focusable="false">
      <line
        x1="12"
        y1="60"
        x2="160"
        y2="60"
        stroke="var(--color-axis)"
        strokeWidth="1"
      />
      <line
        x1="12"
        y1="24"
        x2="160"
        y2="24"
        stroke="var(--color-grid)"
        strokeWidth="1"
        strokeDasharray="2 4"
      />

      <motion.path
        d={GAP_AREA}
        fill="var(--color-series-1)"
        fillOpacity={0.09}
        initial={{ opacity: reduced ? 1 : 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VIEWPORT}
        transition={{
          duration: reduced ? 0 : 0.8,
          delay: reduced ? 0 : 0.9,
          ease: EASE.outExpo,
        }}
      />

      <motion.path
        d={CONTROL}
        fill="none"
        stroke="var(--color-series-2)"
        strokeWidth="2"
        strokeLinecap="round"
        {...draw(0.14)}
      />
      <motion.path
        d={TREATED}
        fill="none"
        stroke="var(--color-series-1)"
        strokeWidth="2.4"
        strokeLinecap="round"
        {...draw(0)}
      />

      {/* Direct labels beat a legend, even at this size. */}
      <text
        x={124}
        y={18}
        fontSize="7"
        letterSpacing="0.08em"
        fill="var(--color-ink-2)"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        TREATED
      </text>
      <text
        x={124}
        y={43}
        fontSize="7"
        letterSpacing="0.08em"
        fill="var(--color-ink-3)"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        CONTROL
      </text>
    </svg>
  );
}
