"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";
import DiagramFrame, { ORD_RAMP, SvgTooltip, TOKEN, q, svgId } from "./DiagramFrame";

/**
 * A causal self-attention weight matrix.
 *
 * Magnitude, one hue: the ordinal violet ramp light→dark. A categorical
 * palette here would be a lie — these values differ in amount, not in kind.
 *
 * The figure resolves row by row on entry, which is exactly how a decoder
 * fills the matrix: query position i can only see keys j ≤ i, so each new row
 * adds one more legal column. The stepped boundary makes that mask visible
 * rather than implied.
 */

const VW = 640;
const VH = 430;

const N = 8;
const CELL = 32;
const GAP = 2;
const STEP = CELL + GAP;
const GRID_X = 150;
const GRID_Y = 116;
const GRID_SIDE = N * STEP - GAP;

const TOKENS = ["The", "model", "learns", "to", "attend", "over", "past", "tokens"];

/** Deterministic so server and client render byte-identical markup. */
function hash(i: number, j: number) {
  const s = Math.sin((i + 1) * 12.9898 + (j + 1) * 78.233) * 43758.5453;
  return q(s - Math.floor(s));
}

/**
 * Softmax over the causally-legal keys, with the three structures every
 * trained decoder actually shows: a self-attention spike, an attention sink on
 * the first token, and a recency gradient.
 */
const WEIGHTS: number[][] = TOKENS.map((_, i) => {
  const logits = TOKENS.map((__, j) => {
    if (j > i) return Number.NEGATIVE_INFINITY;
    return (
      0.9 * hash(i, j) +
      (j === i ? 1.5 : 0) +
      (j === 0 ? 1.1 : 0) +
      1.4 * Math.exp(-(i - j) / 2.4)
    );
  });
  const max = Math.max(...logits.filter((z) => Number.isFinite(z)));
  const exps = logits.map((z) => (Number.isFinite(z) ? Math.exp(z - max) : 0));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => q(e / sum));
});

/** Perceptual easing — raw softmax mass leaves later rows unreadably pale. */
function rampIndex(w: number) {
  return Math.min(4, Math.max(0, Math.floor(Math.pow(w, 0.45) * 5)));
}

const MASK_BOUNDARY = (() => {
  let d = `M ${GRID_X} ${GRID_Y}`;
  for (let i = 0; i < N; i += 1) {
    d += ` H ${GRID_X + (i + 1) * STEP - GAP / 2} V ${GRID_Y + (i + 1) * STEP - GAP / 2}`;
  }
  return d;
})();

export default function AttentionDiagram() {
  const reduced = usePrefersReducedMotion();
  const uid = svgId(useId());
  const hatch = `${uid}-hatch`;

  const [hover, setHover] = useState<{ i: number; j: number } | null>(null);
  const [scanRow, setScanRow] = useState(0);

  /* Observe the HTML wrapper, not the SVG children: IntersectionObserver on
     nested SVG nodes is inconsistent across engines. */
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "-12% 0px" });

  /* The scan walks the query positions so the mask visibly grows. It yields to
     the pointer: reading a cell should never fight a moving highlight. */
  useEffect(() => {
    if (reduced || hover) return;
    const id = window.setInterval(() => setScanRow((r) => (r + 1) % N), 1500);
    return () => window.clearInterval(id);
  }, [reduced, hover]);

  const activeRow = hover ? hover.i : scanRow;
  const legalKeys = activeRow + 1;

  const cells = useMemo(
    () =>
      WEIGHTS.flatMap((row, i) =>
        row.map((w, j) => ({ i, j, w, masked: j > i }))
      ),
    []
  );

  return (
    <DiagramFrame
      title="Figure — causal self-attention weights"
      note="Schematic"
      minWidth={540}
      description="Each row is one query position; each column is a key it can attend to. Colour encodes softmax weight on a single-hue ordinal ramp — light is low, dark is high. The stepped boundary is the causal mask: position i never sees a token to its right."
      footnote="Hover any cell for its exact weight. Rows sum to 1."
    >
      <div ref={wrapRef} className="relative">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Attention heatmap for ${N} tokens. Rows are query positions, columns are keys. Colour intensity encodes attention weight on a single-hue violet ramp, and a stepped boundary marks the causal mask that hides future tokens.`}
          onPointerLeave={() => setHover(null)}
        >
          <title>Causal self-attention weight matrix</title>

          <defs>
            <pattern
              id={hatch}
              width={6}
              height={6}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width={6} height={6} fill={TOKEN.canvas2} />
              <line x1={0} y1={0} x2={0} y2={6} stroke={TOKEN.grid} strokeWidth={2.5} />
            </pattern>
          </defs>

          {/* ---- Axis titles -------------------------------------------- */}
          <text
            x={GRID_X + GRID_SIDE / 2}
            y={38}
            textAnchor="middle"
            fontSize={11}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            KEYS — ATTENDED TO →
          </text>
          <text
            x={78}
            y={GRID_Y + GRID_SIDE / 2}
            textAnchor="middle"
            fontSize={11}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
            transform={`rotate(-90 78 ${GRID_Y + GRID_SIDE / 2})`}
          >
            QUERIES ↓
          </text>

          {/* ---- Token labels -------------------------------------------- */}
          {TOKENS.map((t, j) => {
            const cx = GRID_X + j * STEP + CELL / 2;
            return (
              <text
                key={`col-${j}`}
                x={cx}
                y={GRID_Y - 10}
                fontSize={10.5}
                fontFamily="var(--font-mono)"
                fill={j <= activeRow ? TOKEN.ink : TOKEN.ink4}
                transform={`rotate(-90 ${cx} ${GRID_Y - 10})`}
              >
                {t}
              </text>
            );
          })}
          {TOKENS.map((t, i) => (
            <text
              key={`row-${i}`}
              x={GRID_X - 12}
              y={GRID_Y + i * STEP + CELL / 2 + 4}
              textAnchor="end"
              fontSize={10.5}
              fontFamily="var(--font-mono)"
              fill={i === activeRow ? TOKEN.ink : TOKEN.ink3}
              fontWeight={i === activeRow ? 500 : 400}
            >
              {t}
            </text>
          ))}

          {/* ---- The matrix ---------------------------------------------- */}
          <motion.g initial="hidden" animate={inView || reduced ? "show" : "hidden"}>
            {cells.map(({ i, j, w, masked }) => {
              const x = GRID_X + j * STEP;
              const y = GRID_Y + i * STEP;
              const dimmed = !masked && i !== activeRow && hover !== null;
              return (
                <motion.rect
                  key={`${i}-${j}`}
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  rx={4}
                  fill={masked ? `url(#${hatch})` : ORD_RAMP[rampIndex(w)]}
                  /* Dimming rides on `fill-opacity`, never `opacity` — the
                     entrance variant already owns `opacity`, and two writers
                     on one property silently cancel each other out. */
                  fillOpacity={dimmed ? 0.35 : 1}
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        duration: reduced ? 0 : 0.4,
                        delay: reduced ? 0 : i * 0.13 + j * 0.03,
                        ease: EASE.outExpo,
                      },
                    },
                  }}
                  onPointerEnter={() => !masked && setHover({ i, j })}
                  className="transition-[fill-opacity] duration-300"
                />
              );
            })}
          </motion.g>

          {/* Mask boundary — drawn over the cells so it never gets buried. */}
          <path
            d={MASK_BOUNDARY}
            fill="none"
            stroke={TOKEN.ink3}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active query row. Framer owns `y`, so nothing else may write it. */}
          <motion.rect
            x={GRID_X - 5}
            width={GRID_SIDE + 10}
            height={CELL + 8}
            rx={7}
            fill="none"
            stroke={TOKEN.ink}
            strokeWidth={1.5}
            initial={false}
            animate={{ y: GRID_Y + activeRow * STEP - 4 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            pointerEvents="none"
          />

          {/* Hovered cell ring, 2px surface halo so it reads on any ramp step. */}
          {hover && (
            <rect
              x={GRID_X + hover.j * STEP - 2}
              y={GRID_Y + hover.i * STEP - 2}
              width={CELL + 4}
              height={CELL + 4}
              rx={6}
              fill="none"
              stroke={TOKEN.surface}
              strokeWidth={3}
              pointerEvents="none"
            />
          )}

          {/* ---- Side panel ---------------------------------------------- */}
          <g>
            <text
              x={452}
              y={124}
              fontSize={10}
              fontFamily="var(--font-mono)"
              letterSpacing="0.14em"
              fill={TOKEN.ink3}
            >
              CAUSAL MASK
            </text>
            <rect
              x={452}
              y={138}
              width={52}
              height={52}
              rx={6}
              fill={`url(#${hatch})`}
            />
            <path
              d="M 452 138 L 452 190 L 504 190 Z"
              fill={TOKEN.ord3}
              opacity={0.9}
            />
            <text x={516} y={155} fontSize={11} fill={TOKEN.ink2}>
              query i attends
            </text>
            <text x={516} y={170} fontSize={11} fill={TOKEN.ink2}>
              only to keys j ≤ i
            </text>
            <text
              x={516}
              y={186}
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill={TOKEN.ink4}
            >
              future = hatched
            </text>

            <line x1={452} y1={218} x2={624} y2={218} stroke={TOKEN.grid} strokeWidth={1} />

            <text
              x={452}
              y={244}
              fontSize={10}
              fontFamily="var(--font-mono)"
              letterSpacing="0.14em"
              fill={TOKEN.ink3}
            >
              ACTIVE QUERY
            </text>
            <text
              x={452}
              y={272}
              fontSize={17}
              fontWeight={600}
              fontFamily="var(--font-display)"
              fill={TOKEN.ink}
            >
              “{TOKENS[activeRow]}”
            </text>
            <text
              x={452}
              y={292}
              fontSize={10.5}
              fontFamily="var(--font-mono)"
              fill={TOKEN.ink3}
            >
              position {activeRow} · {legalKeys} legal key{legalKeys === 1 ? "" : "s"}
            </text>

            {/* Sequential colour key — one hue, low → high. */}
            <text
              x={452}
              y={334}
              fontSize={10}
              fontFamily="var(--font-mono)"
              letterSpacing="0.14em"
              fill={TOKEN.ink3}
            >
              ATTENTION WEIGHT
            </text>
            {ORD_RAMP.map((c, k) => (
              <rect
                key={c}
                x={452 + k * 35}
                y={344}
                width={33}
                height={13}
                rx={2}
                fill={c}
              />
            ))}
            <text x={452} y={374} fontSize={10} fontFamily="var(--font-mono)" fill={TOKEN.ink3}>
              low
            </text>
            <text
              x={625}
              y={374}
              textAnchor="end"
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill={TOKEN.ink3}
            >
              high
            </text>
          </g>
        </svg>

        {hover && (
          <SvgTooltip
            x={GRID_X + hover.j * STEP + CELL / 2}
            y={GRID_Y + hover.i * STEP - 2}
            viewWidth={VW}
            viewHeight={VH}
          >
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
              weight
            </span>
            <span className="tabular block font-display text-base font-semibold text-ink">
              {WEIGHTS[hover.i][hover.j].toFixed(3)}
            </span>
            <span className="mt-1 block text-ink-2">
              query “{TOKENS[hover.i]}” → key “{TOKENS[hover.j]}”
            </span>
          </SvgTooltip>
        )}
      </div>
    </DiagramFrame>
  );
}
