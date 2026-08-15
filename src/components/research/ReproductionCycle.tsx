"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";

/**
 * The reproduction cycle: read → implement → ablate → write up, looping.
 *
 * This is the visual form of the quarterly paper habit. It is a *diagram*, not
 * a decoration, so it is built from real geometry: four stations on a ring, a
 * carrier that travels the ring at the same rate the stations advance, and a
 * centre that states the cadence.
 *
 * Under reduced motion the ring goes static and every station is shown at full
 * weight — the information survives without the loop.
 */

const STAGES = [
  { id: "read", label: "Read", note: "Paper, front to back" },
  { id: "implement", label: "Implement", note: "From scratch, no shortcuts" },
  { id: "ablate", label: "Ablate", note: "Break it to find the load-bearing part" },
  { id: "write", label: "Write up", note: "Including what did not work" },
] as const;

/** Seconds each station holds before the cycle advances. */
const DWELL = 2800;

/* Ring geometry, in viewBox units. Kept as constants so the station
   coordinates and the carrier orbit can never disagree. The box is wider than
   the ring so the side labels have room to sit outside it. */
const VB_W = 340;
const VB_H = 250;
const CX = 170;
const CY = 120;
const R = 68;

/** Station anchors, clockwise from twelve o'clock. */
const STATIONS = [
  { x: CX, y: CY - R, lx: CX, ly: CY - R - 26, anchor: "middle" as const },
  { x: CX + R, y: CY, lx: CX + R + 16, ly: CY + 4, anchor: "start" as const },
  { x: CX, y: CY + R, lx: CX, ly: CY + R + 30, anchor: "middle" as const },
  { x: CX - R, y: CY, lx: CX - R - 16, ly: CY + 4, anchor: "end" as const },
];

export default function ReproductionCycle({
  className = "",
}: {
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(
      () => setStage((s) => (s + 1) % STAGES.length),
      DWELL
    );
    return () => window.clearInterval(id);
  }, [reduced]);

  const active = STAGES[stage];

  return (
    <figure className={`m-0 ${className}`}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="w-full"
        role="img"
        aria-label="Reproduction cycle: read, implement, ablate, write up — repeating each quarter."
      >
        {/* --- Ring ---------------------------------------------------------- */}
        <circle
          cx={CX}
          cy={CY}
          r={R}
          className="fill-none stroke-grid"
          strokeWidth={10}
        />
        <circle
          cx={CX}
          cy={CY}
          r={R}
          className="fill-none stroke-axis"
          strokeWidth={1}
        />

        {/* Travelling carrier. Rotating the whole group about the ring centre
            keeps the dot exactly on the path at any angle. */}
        {!reduced && (
          <motion.g
            style={{ transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box" }}
            animate={{ rotate: 360 }}
            transition={{
              duration: (DWELL * STAGES.length) / 1000,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            {/* Comet tail: a quarter-ring arc that leads the dot. */}
            <circle
              cx={CX}
              cy={CY}
              r={R}
              className="fill-none stroke-violet-400"
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={`${(2 * Math.PI * R) / 7} ${2 * Math.PI * R}`}
              strokeDashoffset={(2 * Math.PI * R) / 7}
              opacity={0.42}
              transform={`rotate(-90 ${CX} ${CY})`}
            />
            <circle cx={CX} cy={CY - R} r={5} className="fill-violet-600" />
            <circle
              cx={CX}
              cy={CY - R}
              r={11}
              className="fill-violet-400"
              opacity={0.22}
            />
          </motion.g>
        )}

        {/* --- Stations ------------------------------------------------------ */}
        {STAGES.map((s, i) => {
          const pos = STATIONS[i];
          const isActive = reduced || i === stage;
          return (
            <g key={s.id}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isActive ? 7 : 5}
                className={
                  isActive ? "fill-violet-700" : "fill-white stroke-violet-300"
                }
                strokeWidth={1.5}
                style={{
                  transition: "r 420ms cubic-bezier(0.16,1,0.3,1), fill 420ms",
                }}
              />
              <text
                x={pos.lx}
                y={pos.ly}
                textAnchor={pos.anchor}
                className={`font-mono text-[11px] uppercase ${
                  isActive ? "fill-ink" : "fill-ink-4"
                }`}
                style={{ letterSpacing: "0.12em", transition: "fill 420ms" }}
              >
                {s.label}
              </text>
            </g>
          );
        })}

        {/* --- Centre: the cadence ------------------------------------------- */}
        <text
          x={CX}
          y={CY - 4}
          textAnchor="middle"
          className="fill-ink font-display text-[30px] font-semibold"
          style={{ letterSpacing: "-0.03em" }}
        >
          1×
        </text>
        <text
          x={CX}
          y={CY + 18}
          textAnchor="middle"
          className="fill-ink-3 font-mono text-[10px] uppercase"
          style={{ letterSpacing: "0.18em" }}
        >
          per quarter
        </text>
      </svg>

      {/* The active station's note, swapped in sync with the ring. Reduced
          motion pins it to the first stage rather than flickering. */}
      <figcaption className="mt-2 min-h-[3.5rem] text-center">
        {reduced ? (
          <span className="text-sm leading-snug text-ink-3">
            Read, implement, ablate, write up — every quarter.
          </span>
        ) : (
          <motion.span
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE.outExpo }}
            className="inline-block text-sm leading-snug text-ink-3"
          >
            <span className="font-medium text-ink-2">{active.label}</span>
            <span aria-hidden className="mx-2 text-violet-300">
              /
            </span>
            {active.note}
          </motion.span>
        )}
      </figcaption>
    </figure>
  );
}
