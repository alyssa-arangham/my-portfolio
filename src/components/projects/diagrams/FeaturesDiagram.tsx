"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";
import DiagramFrame, { ORD_RAMP, SvgTooltip, TOKEN, q, svgId } from "./DiagramFrame";

/**
 * A k-sparse autoencoder, drawn as what it actually does: take a dense,
 * polysemantic residual-stream vector, blow it up into a much wider
 * dictionary, keep only the top-k activations, and decode back.
 *
 * The steering control is the part that matters. Interpretability claims are
 * cheap until you can clamp a feature and watch the output move — so the
 * figure lets you do exactly that.
 */

const VW = 640;
const VH = 440;

/* --- Dense residual stream (left) ---------------------------------------- */
const DENSE_X = 46;
const DENSE_W = 54;
const DENSE_Y = 76;
const DENSE_CELL = 22;
const DENSE_STEP = 26;
const DENSE_N = 12;

/* --- Sparse dictionary (middle) ------------------------------------------ */
const GRID_X = 196;
const GRID_Y = 132;
const GRID_COLS = 8;
const GRID_ROWS = 6;
const GRID_CELL = 22;
const GRID_STEP = 26;
const GRID_N = GRID_COLS * GRID_ROWS;

/* --- Output bars (right) -------------------------------------------------- */
const BAR_X = 452;
const BAR_MAX = 178;

const BASELINE = 0.46;

function hash(seed: number, salt = 1) {
  const s = Math.sin((seed + 1) * 91.7 * salt + 33.7) * 43758.5453;
  return q(s - Math.floor(s));
}

/** Every neuron carries several unrelated concepts — hence the flat, busy column. */
const DENSE_VALUES = Array.from({ length: DENSE_N }, (_, i) => 0.45 + 0.5 * hash(i, 1.3));

/** Pre-top-k candidate activations: many small, a few large. */
const CANDIDATES = Array.from({ length: GRID_N }, (_, i) => hash(i, 2.1) ** 2.2);

type Feature = {
  /** Index into the 48-cell dictionary grid. */
  cell: number;
  label: string;
  activation: number;
  /** How much this feature contributes to the decoded output. */
  contribution: number;
};

const FEATURES: Feature[] = [
  { cell: 5, label: "feature 1", activation: 0.61, contribution: 0.11 },
  { cell: 13, label: "feature 2", activation: 0.74, contribution: 0.15 },
  { cell: 20, label: "numerical comparison", activation: 0.88, contribution: 0.23 },
  { cell: 29, label: "feature 4", activation: 0.55, contribution: 0.09 },
  { cell: 38, label: "feature 5", activation: 0.67, contribution: 0.13 },
];

const CLAMPS = [0, 1, 3] as const;

export default function FeaturesDiagram() {
  const reduced = usePrefersReducedMotion();
  const uid = svgId(useId());
  const arrow = `${uid}-arrow`;

  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "-15% 0px" });

  /* 0 = dense only · 1 = all candidates firing · 2 = top-k survives */
  const [phase, setPhase] = useState(0);
  const [runId, setRunId] = useState(0);
  const [selected, setSelected] = useState(2);
  const [clamp, setClamp] = useState<number>(1);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setPhase(2);
      return;
    }
    setPhase(0);
    const t1 = window.setTimeout(() => setPhase(1), 420);
    const t2 = window.setTimeout(() => setPhase(2), 1450);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [inView, reduced, runId]);

  const feature = FEATURES[selected];
  const steered = Math.max(
    0,
    Math.min(1, BASELINE + (clamp - 1) * feature.contribution)
  );
  const delta = steered - BASELINE;

  const featureByCell = new Map(FEATURES.map((f, i) => [f.cell, i]));
  const hoveredFeature = hover !== null ? featureByCell.get(hover) : undefined;

  return (
    <DiagramFrame
      title="Figure — sparse feature decomposition & steering"
      note="Schematic"
      minWidth={540}
      legend={[
        { label: "Baseline output", color: TOKEN.muted, shape: "swatch" },
        { label: "Clamped output", color: TOKEN.series1, shape: "swatch" },
      ]}
      description="A dense residual-stream vector is projected into a far wider dictionary, where a top-k rule keeps only a handful of features alive. Clamping one of those features at inference time moves the decoded output — which is what separates an interpretable feature from a merely suggestive one."
      footnote="Colour on the dictionary encodes activation magnitude on a single-hue ramp; empty cells are inactive."
      controls={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label-mono">Feature</span>
            {FEATURES.map((f, i) => (
              <button
                key={f.label}
                type="button"
                onClick={() => setSelected(i)}
                aria-pressed={selected === i}
                data-cursor="link"
                className={`rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  selected === i
                    ? "bg-violet-700 text-white"
                    : "bg-white/70 text-ink-2 ring-1 ring-violet-200 hover:ring-violet-400"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="label-mono">Clamp</span>
            {CLAMPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setClamp(c)}
                aria-pressed={clamp === c}
                aria-label={
                  c === 0
                    ? "Ablate the selected feature"
                    : `Clamp the selected feature at ${c} times its value`
                }
                data-cursor="link"
                className={`tabular rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                  clamp === c
                    ? "bg-violet-700 text-white"
                    : "bg-white/70 text-ink-2 ring-1 ring-violet-200 hover:ring-violet-400"
                }`}
              >
                ×{c}
              </button>
            ))}
            <span className="font-mono text-[11px] text-ink-3">
              {clamp === 0 ? "ablated" : clamp === 1 ? "unchanged" : "amplified"}
            </span>

            <button
              type="button"
              onClick={() => setRunId((r) => r + 1)}
              data-cursor="link"
              className="ml-auto rounded-full px-3 py-1 font-mono text-[11px] text-ink-2 underline decoration-violet-300 underline-offset-4 transition-colors hover:text-violet-700"
            >
              replay top-k
            </button>
          </div>
        </div>
      }
    >
      <div ref={wrapRef} className="relative">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          className="h-auto w-full"
          role="img"
          aria-label="A dense 2048-dimensional residual-stream vector on the left is encoded into a wide dictionary grid in the middle, where a top-k rule leaves only five features active, then decoded into an output bar on the right that changes length when a feature is clamped."
          onPointerLeave={() => setHover(null)}
        >
          <title>Sparse autoencoder feature decomposition and steering</title>

          <defs>
            <marker
              id={arrow}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill={TOKEN.axis} />
            </marker>
          </defs>

          {/* ---- Dense residual stream ----------------------------------- */}
          <text
            x={DENSE_X + DENSE_W / 2}
            y={52}
            textAnchor="middle"
            fontSize={12.5}
            fontWeight={600}
            fontFamily="var(--font-display)"
            fill={TOKEN.ink}
          >
            Residual
          </text>
          <text
            x={DENSE_X + DENSE_W / 2}
            y={67}
            textAnchor="middle"
            fontSize={12.5}
            fontWeight={600}
            fontFamily="var(--font-display)"
            fill={TOKEN.ink}
          >
            stream
          </text>
          {DENSE_VALUES.map((v, i) => (
            <motion.rect
              key={i}
              x={DENSE_X}
              y={DENSE_Y + i * DENSE_STEP}
              width={DENSE_W}
              height={DENSE_CELL}
              rx={4}
              fill={ORD_RAMP[Math.min(4, Math.max(1, Math.floor(v * 5)))]}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: i * 0.045, ease: EASE.outExpo }}
            />
          ))}
          <text
            x={DENSE_X + DENSE_W / 2}
            y={402}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            2048-d
          </text>
          <text
            x={DENSE_X + DENSE_W / 2}
            y={416}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            polysemantic
          </text>

          {/* ---- Encoder ------------------------------------------------- */}
          <line
            x1={110}
            y1={222}
            x2={186}
            y2={222}
            stroke={TOKEN.axis}
            strokeWidth={2}
            markerEnd={`url(#${arrow})`}
          />
          <text
            x={148}
            y={208}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            W_enc · ReLU
          </text>
          <motion.text
            x={148}
            y={240}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={phase === 2 ? TOKEN.series1 : TOKEN.ink4}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: phase >= 1 ? 1 : 0.35 }}
            transition={{ duration: 0.4 }}
          >
            top-k · k=5
          </motion.text>

          {/* ---- Sparse dictionary --------------------------------------- */}
          <text
            x={GRID_X + (GRID_COLS * GRID_STEP - 4) / 2}
            y={108}
            textAnchor="middle"
            fontSize={12.5}
            fontWeight={600}
            fontFamily="var(--font-display)"
            fill={TOKEN.ink}
          >
            Learned feature dictionary
          </text>
          {Array.from({ length: GRID_N }, (_, f) => {
            const col = f % GRID_COLS;
            const row = Math.floor(f / GRID_COLS);
            const x = GRID_X + col * GRID_STEP;
            const y = GRID_Y + row * GRID_STEP;
            const fi = featureByCell.get(f);
            const firing = fi !== undefined;
            const candidateShade =
              ORD_RAMP[Math.min(2, Math.floor(CANDIDATES[f] * 4))];

            return (
              <g
                key={f}
                onPointerEnter={() => setHover(f)}
                onClick={() => fi !== undefined && setSelected(fi)}
              >
                {/* Empty socket — always there, so "off" reads as a real state. */}
                <rect
                  x={x}
                  y={y}
                  width={GRID_CELL}
                  height={GRID_CELL}
                  rx={4}
                  fill={TOKEN.canvas2}
                  stroke={TOKEN.grid}
                  strokeWidth={1}
                />

                {/* Pre-top-k candidate activation. */}
                <motion.rect
                  x={x}
                  y={y}
                  width={GRID_CELL}
                  height={GRID_CELL}
                  rx={4}
                  fill={candidateShade}
                  initial={false}
                  animate={{ opacity: phase === 1 && !firing ? 0.9 : 0 }}
                  transition={{ duration: 0.35, delay: phase === 1 ? f * 0.006 : 0 }}
                />

                {/* Survivors of the top-k rule. */}
                {firing && (
                  <motion.rect
                    x={x}
                    y={y}
                    width={GRID_CELL}
                    height={GRID_CELL}
                    rx={4}
                    fill={ORD_RAMP[4]}
                    initial={false}
                    animate={
                      phase === 2
                        ? { opacity: reduced ? 1 : [1, 0.72, 1] }
                        : { opacity: phase === 1 ? 0.9 : 0 }
                    }
                    transition={
                      phase === 2 && !reduced
                        ? {
                            duration: 3.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: (fi ?? 0) * 0.5,
                          }
                        : { duration: 0.4 }
                    }
                  />
                )}

                {firing && selected === fi && (
                  <rect
                    x={x - 3}
                    y={y - 3}
                    width={GRID_CELL + 6}
                    height={GRID_CELL + 6}
                    rx={6}
                    fill="none"
                    stroke={TOKEN.ink}
                    strokeWidth={1.5}
                  />
                )}
              </g>
            );
          })}
          <text
            x={GRID_X + (GRID_COLS * GRID_STEP - 4) / 2}
            y={306}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            16K features · 48 shown
          </text>
          <text
            x={GRID_X + (GRID_COLS * GRID_STEP - 4) / 2}
            y={320}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            sparse · monosemantic
          </text>

          {/* ---- Decoder ------------------------------------------------- */}
          <line
            x1={408}
            y1={208}
            x2={442}
            y2={208}
            stroke={TOKEN.axis}
            strokeWidth={2}
            markerEnd={`url(#${arrow})`}
          />
          <text
            x={425}
            y={194}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            W_dec
          </text>

          {/* ---- Output ---------------------------------------------------- */}
          <text
            x={BAR_X}
            y={126}
            fontSize={10}
            fontFamily="var(--font-mono)"
            letterSpacing="0.14em"
            fill={TOKEN.ink3}
          >
            DECODED OUTPUT
          </text>

          <text x={BAR_X} y={158} fontSize={11} fill={TOKEN.ink2}>
            baseline
          </text>
          <rect
            x={BAR_X}
            y={164}
            width={BAR_MAX}
            height={14}
            rx={7}
            fill={TOKEN.grid}
          />
          <rect
            x={BAR_X}
            y={164}
            width={BAR_MAX * BASELINE}
            height={14}
            rx={7}
            fill={TOKEN.muted}
          />

          <text x={BAR_X} y={204} fontSize={11} fill={TOKEN.ink2}>
            clamped ×{clamp}
          </text>
          <rect
            x={BAR_X}
            y={210}
            width={BAR_MAX}
            height={14}
            rx={7}
            fill={TOKEN.grid}
          />
          <motion.rect
            x={BAR_X}
            y={210}
            height={14}
            rx={7}
            fill={TOKEN.series1}
            initial={false}
            animate={{ width: Math.max(BAR_MAX * steered, 8) }}
            transition={{ type: "spring", stiffness: 180, damping: 24 }}
          />

          {/* Baseline reference tick, so the delta is legible at a glance. */}
          <line
            x1={BAR_X + BAR_MAX * BASELINE}
            y1={160}
            x2={BAR_X + BAR_MAX * BASELINE}
            y2={232}
            stroke={TOKEN.axis}
            strokeWidth={1.5}
            strokeDasharray="3 4"
          />

          <text
            x={BAR_X}
            y={258}
            fontSize={12}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink2}
          >
            Δ {delta >= 0 ? "+" : "−"}
            {Math.abs(delta).toFixed(2)}
          </text>

          <line x1={BAR_X} y1={286} x2={630} y2={286} stroke={TOKEN.grid} strokeWidth={1} />

          <text
            x={BAR_X}
            y={310}
            fontSize={10}
            fontFamily="var(--font-mono)"
            letterSpacing="0.14em"
            fill={TOKEN.ink3}
          >
            SELECTED FEATURE
          </text>
          <text
            x={BAR_X}
            y={334}
            fontSize={14}
            fontWeight={600}
            fontFamily="var(--font-display)"
            fill={TOKEN.ink}
          >
            {feature.label}
          </text>
          <text
            x={BAR_X}
            y={352}
            fontSize={10.5}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            activation {feature.activation.toFixed(2)}
          </text>
        </svg>

        {hover !== null && (
          <SvgTooltip
            x={GRID_X + (hover % GRID_COLS) * GRID_STEP + GRID_CELL / 2}
            y={GRID_Y + Math.floor(hover / GRID_COLS) * GRID_STEP - 2}
            viewWidth={VW}
            viewHeight={VH}
          >
            {hoveredFeature !== undefined ? (
              <>
                <span className="block font-display text-[13px] font-semibold text-ink">
                  {FEATURES[hoveredFeature].label}
                </span>
                <span className="tabular mt-0.5 block font-mono text-[11px] text-ink-3">
                  activation {FEATURES[hoveredFeature].activation.toFixed(2)} · click to
                  steer
                </span>
              </>
            ) : (
              <span className="block text-ink-3">
                inactive — pruned by the top-k rule
              </span>
            )}
          </SvgTooltip>
        )}
      </div>
    </DiagramFrame>
  );
}
