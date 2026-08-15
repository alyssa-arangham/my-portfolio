"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";
import DiagramFrame, { SvgTooltip, TOKEN, q } from "./DiagramFrame";

/**
 * A Qini curve — the evaluation that makes uplift modeling a different job
 * from response modeling.
 *
 * Three series, so identity is never carried by colour alone: every curve is
 * directly labelled *and* appears in the legend, and the random baseline is
 * dashed as well as gray. `series-1` goes to the uplift model because that is
 * the claim the chart exists to make; `muted-mark` goes to the do-nothing
 * baseline; `series-2` to propensity, the thing being beaten.
 */

const VW = 640;
const VH = 400;
const PX0 = 76;
const PX1 = 596;
const PY0 = 44;
const PY1 = 316;

/** Fraction of the population where the budget runs out. */
const BUDGET = 0.3;
/** Where the direct labels sit — chosen so the three curves are well separated. */
const LABEL_T = 0.72;

const fx = (t: number) => q(PX0 + t * (PX1 - PX0), 3);
const fy = (v: number) => q(PY1 - v * (PY1 - PY0), 3);

/* Concave: the model finds the persuadable customers early and then runs out
   of them. Both baselines terminate at the same point, because targeting the
   entire population captures the same total lift however you order it. */
const uplift = (t: number) => t * (2 - t);
const propensity = (t: number) => 1.56 * t - 0.56 * t * t;
const random = (t: number) => t;

const SAMPLES = Array.from({ length: 61 }, (_, i) => i / 60);

function toPath(f: (t: number) => number) {
  return SAMPLES.map((t, i) => `${i === 0 ? "M" : "L"} ${fx(t)} ${fy(f(t))}`).join(" ");
}

const UPLIFT_PATH = toPath(uplift);
const PROPENSITY_PATH = toPath(propensity);
const RANDOM_PATH = toPath(random);

/** The Qini area: everything the model captures above random ordering. */
const QINI_AREA = `${toPath(uplift)} ${[...SAMPLES]
  .reverse()
  .map((t) => `L ${fx(t)} ${fy(random(t))}`)
  .join(" ")} Z`;

const SERIES = [
  { key: "uplift", label: "Uplift model", color: TOKEN.series1, f: uplift },
  { key: "propensity", label: "Propensity", color: TOKEN.series2, f: propensity },
  { key: "random", label: "Random", color: TOKEN.muted, f: random },
] as const;

export default function UpliftDiagram() {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "-12% 0px" });
  const shown = reduced || inView;

  const [cursorT, setCursorT] = useState<number | null>(null);

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const target = e.currentTarget.ownerSVGElement;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    /* The SVG scales uniformly, so a ratio across the element is a ratio
       across the viewBox. */
    const px = ((e.clientX - rect.left) / rect.width) * VW;
    setCursorT(Math.min(1, Math.max(0, (px - PX0) / (PX1 - PX0))));
  };

  return (
    <DiagramFrame
      title="Figure — Qini curve vs. baselines"
      note="Schematic"
      minWidth={540}
      legend={[
        { label: "Uplift model", color: TOKEN.series1, shape: "line" },
        { label: "Propensity ranking", color: TOKEN.series2, shape: "line" },
        { label: "Random targeting", color: TOKEN.muted, shape: "dashed" },
        { label: "Qini area — lift over random", color: TOKEN.ord1, shape: "band" },
      ]}
      description="Rank the population by predicted treatment effect and the incremental conversions arrive early; rank it by predicted response and you spend budget on people who would have converted anyway. The vertical gap at a fixed budget is the whole argument for uplift modeling."
      footnote="Hover the plot for values at any targeting depth."
    >
      <div ref={wrapRef} className="relative">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          className="h-auto w-full"
          role="img"
          aria-label="Qini curve. The uplift model curve rises steeply and plateaus, sitting above a propensity-ranking curve, which in turn sits above the diagonal random-targeting baseline. At a 30 percent budget the uplift model captures 22 percent more incremental conversions than propensity ranking."
          onPointerLeave={() => setCursorT(null)}
        >
          <title>Qini curve comparing uplift, propensity and random targeting</title>

          {/* ---- Chrome ---------------------------------------------------- */}
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={`y${v}`}>
              <line
                x1={PX0}
                y1={fy(v)}
                x2={PX1}
                y2={fy(v)}
                stroke={TOKEN.grid}
                strokeWidth={1}
              />
              <text
                x={PX0 - 10}
                y={fy(v) + 4}
                textAnchor="end"
                fontSize={10}
                fontFamily="var(--font-mono)"
                fill={TOKEN.ink3}
              >
                {v * 100}%
              </text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <text
              key={`x${t}`}
              x={fx(t)}
              y={PY1 + 20}
              textAnchor="middle"
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill={TOKEN.ink3}
            >
              {t * 100}%
            </text>
          ))}
          <line x1={PX0} y1={PY1} x2={PX1} y2={PY1} stroke={TOKEN.axis} strokeWidth={1.5} />
          <line x1={PX0} y1={PY0} x2={PX0} y2={PY1} stroke={TOKEN.axis} strokeWidth={1.5} />

          <text
            x={(PX0 + PX1) / 2}
            y={356}
            textAnchor="middle"
            fontSize={11}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            POPULATION TARGETED →
          </text>
          <text
            x={24}
            y={(PY0 + PY1) / 2}
            textAnchor="middle"
            fontSize={11}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
            transform={`rotate(-90 24 ${(PY0 + PY1) / 2})`}
          >
            INCREMENTAL CONVERSIONS
          </text>

          {/* ---- Qini area -------------------------------------------------- */}
          <motion.path
            d={QINI_AREA}
            fill={TOKEN.ord1}
            initial={{ opacity: 0 }}
            animate={{ opacity: shown ? 0.28 : 0 }}
            transition={{ duration: 0.8, delay: reduced ? 0 : 1.1 }}
          />

          {/* ---- Budget marker ---------------------------------------------- */}
          <line
            x1={fx(BUDGET)}
            y1={PY0}
            x2={fx(BUDGET)}
            y2={PY1}
            stroke={TOKEN.axis}
            strokeWidth={1.5}
            strokeDasharray="4 5"
          />
          <text
            x={fx(BUDGET)}
            y={PY0 - 10}
            textAnchor="middle"
            fontSize={10}
            fontFamily="var(--font-mono)"
            fill={TOKEN.ink3}
          >
            BUDGET
          </text>

          {/* ---- Curves ------------------------------------------------------ */}
          <motion.path
            d={RANDOM_PATH}
            fill="none"
            stroke={TOKEN.muted}
            strokeWidth={2}
            strokeDasharray="7 6"
            strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: shown ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.9, ease: EASE.outExpo }}
          />
          <motion.path
            d={PROPENSITY_PATH}
            fill="none"
            stroke={TOKEN.series2}
            strokeWidth={2}
            strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: shown ? 1 : 0 }}
            transition={{
              duration: reduced ? 0 : 1.1,
              delay: reduced ? 0 : 0.18,
              ease: EASE.outExpo,
            }}
          />
          <motion.path
            d={UPLIFT_PATH}
            fill="none"
            stroke={TOKEN.series1}
            strokeWidth={2.5}
            strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: shown ? 1 : 0 }}
            transition={{
              duration: reduced ? 0 : 1.3,
              delay: reduced ? 0 : 0.36,
              ease: EASE.outExpo,
            }}
          />

          {/* ---- Direct labels ---------------------------------------------- */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: shown ? 1 : 0 }}
            transition={{ duration: 0.5, delay: reduced ? 0 : 1.3 }}
          >
            {SERIES.map((s) => (
              <text
                key={s.key}
                x={fx(LABEL_T) + 8}
                y={fy(s.f(LABEL_T)) - 9}
                fontSize={11.5}
                fontWeight={s.key === "uplift" ? 600 : 400}
                fill={s.key === "uplift" ? TOKEN.ink : TOKEN.ink2}
                /* Surface-coloured halo: a direct label has to survive sitting
                   on top of the line it names. */
                stroke={TOKEN.surface}
                strokeWidth={3.5}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {s.label}
              </text>
            ))}
          </motion.g>

          {/* ---- The finding at a fixed budget ------------------------------ */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: shown ? 1 : 0 }}
            transition={{ duration: 0.5, delay: reduced ? 0 : 1.5 }}
          >
            <line
              x1={fx(BUDGET)}
              y1={fy(uplift(BUDGET))}
              x2={fx(BUDGET)}
              y2={fy(propensity(BUDGET))}
              stroke={TOKEN.ink}
              strokeWidth={2}
            />
            <line
              x1={fx(BUDGET) - 5}
              y1={fy(uplift(BUDGET))}
              x2={fx(BUDGET) + 5}
              y2={fy(uplift(BUDGET))}
              stroke={TOKEN.ink}
              strokeWidth={2}
            />
            <line
              x1={fx(BUDGET) - 5}
              y1={fy(propensity(BUDGET))}
              x2={fx(BUDGET) + 5}
              y2={fy(propensity(BUDGET))}
              stroke={TOKEN.ink}
              strokeWidth={2}
            />
            <path
              d={`M ${fx(BUDGET)} ${fy(propensity(BUDGET))} L ${fx(BUDGET) + 14} ${
                fy(propensity(BUDGET)) + 40
              }`}
              stroke={TOKEN.ink4}
              strokeWidth={1}
              fill="none"
            />
            <text
              x={fx(BUDGET) + 18}
              y={fy(propensity(BUDGET)) + 48}
              fontSize={12.5}
              fontWeight={600}
              fontFamily="var(--font-display)"
              fill={TOKEN.ink}
              stroke={TOKEN.surface}
              strokeWidth={3.5}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              +22% incremental conversions
            </text>
            <text
              x={fx(BUDGET) + 18}
              y={fy(propensity(BUDGET)) + 64}
              fontSize={11}
              fontFamily="var(--font-mono)"
              fill={TOKEN.ink3}
              stroke={TOKEN.surface}
              strokeWidth={3}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              vs. propensity ranking, identical budget
            </text>
          </motion.g>

          {/* ---- Crosshair --------------------------------------------------- */}
          {cursorT !== null && (
            <g pointerEvents="none">
              <line
                x1={fx(cursorT)}
                y1={PY0}
                x2={fx(cursorT)}
                y2={PY1}
                stroke={TOKEN.ink3}
                strokeWidth={1}
              />
              {SERIES.map((s) => (
                <circle
                  key={s.key}
                  cx={fx(cursorT)}
                  cy={fy(s.f(cursorT))}
                  r={5}
                  fill={s.color}
                  stroke={TOKEN.surface}
                  strokeWidth={2}
                />
              ))}
            </g>
          )}

          {/* Transparent hit surface — bigger than any mark, by construction. */}
          <rect
            x={PX0}
            y={PY0}
            width={PX1 - PX0}
            height={PY1 - PY0}
            fill="transparent"
            onPointerMove={onMove}
          />
        </svg>

        {cursorT !== null && (
          <SvgTooltip x={fx(cursorT)} y={PY0 - 4} viewWidth={VW} viewHeight={VH}>
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
              {(cursorT * 100).toFixed(0)}% of population targeted
            </span>
            <ul className="mt-1.5 space-y-1">
              {SERIES.map((s) => (
                <li key={s.key} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="h-2 w-2 shrink-0 rounded-full ring-2 ring-surface"
                    style={{ background: s.color }}
                  />
                  <span className="text-ink-2">{s.label}</span>
                  <span className="tabular ml-auto pl-3 font-mono text-ink">
                    {(s.f(cursorT) * 100).toFixed(0)}%
                  </span>
                </li>
              ))}
            </ul>
          </SvgTooltip>
        )}
      </div>
    </DiagramFrame>
  );
}
