"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";
import DiagramFrame, { SvgTooltip, TOKEN, q, svgId } from "./DiagramFrame";

/**
 * Conformal prediction, in two views the project's argument depends on.
 *
 *   "All applicants"  — intervals widen with model uncertainty; a handful of
 *                       true outcomes fall outside the 95% band, which is the
 *                       guarantee working, not failing.
 *   "By segment"      — the same aggregate coverage, split by applicant group,
 *                       where a 9-point spread hides behind the headline number.
 *
 * Emphasis form throughout: one hue for what matters, `muted-mark` gray for
 * everything that is merely context. Nothing here is a rainbow, because none of
 * these marks differ in kind — only in whether they should worry you.
 */

const VW = 640;
const VH = 420;

/* --- Coverage view geometry ---------------------------------------------- */
const PX0 = 68;
const PX1 = 612;
const PY0 = 70;
const PY1 = 330;
const N = 44;

function hash(i: number, salt = 1) {
  const s = Math.sin((i + 1) * 45.19 * salt + 12.34) * 43758.5453;
  return q(s - Math.floor(s));
}

const sx = (i: number) => q(PX0 + ((i + 0.5) * (PX1 - PX0)) / N, 3);
const sy = (v: number) => q(PY1 - v * (PY1 - PY0), 3);

/** Indices whose true outcome lands outside its interval — the honest ~5%. */
const MISSES = new Set([7, 19, 34]);

type Point = {
  i: number;
  centre: number;
  half: number;
  truth: number;
  miss: boolean;
};

const POINTS: Point[] = Array.from({ length: N }, (_, i) => {
  const centre = q(0.5 + 0.16 * Math.sin(i * 0.55) + 0.05 * (hash(i) - 0.5));
  /* Intervals widen to the right because the x-axis is ranked by uncertainty —
     that monotonic shape is the whole reason a conformal set beats a point
     estimate. */
  const half = q(0.045 + 0.2 * Math.pow(i / N, 1.8));
  const miss = MISSES.has(i);
  const offset = miss
    ? (hash(i, 3) > 0.5 ? 1 : -1) * half * 1.42
    : (hash(i, 3) * 2 - 1) * half * 0.86;
  const truth = q(Math.min(0.97, Math.max(0.03, centre + offset)));
  return { i, centre, half, truth, miss };
});

const BAND_TOP = POINTS.map((p) => `${sx(p.i)},${sy(Math.min(1, p.centre + p.half))}`);
const BAND_BOTTOM = [...POINTS]
  .reverse()
  .map((p) => `${sx(p.i)},${sy(Math.max(0, p.centre - p.half))}`);
const BAND_PATH = `M ${BAND_TOP.join(" L ")} L ${BAND_BOTTOM.join(" L ")} Z`;

/** The least-certain decile is abstained on and routed to a human. */
const ABSTAIN_X = PX0 + 0.9 * (PX1 - PX0);

/* --- Segment view geometry ------------------------------------------------ */
const SEGMENTS = [
  { label: "Segment A", coverage: 99 },
  { label: "Segment B", coverage: 97 },
  { label: "Segment C", coverage: 96 },
  { label: "Segment D", coverage: 95 },
  { label: "Segment E", coverage: 92 },
  { label: "Segment F", coverage: 90 },
];
const SX0 = 152;
const SX1 = 598;
const COV_MIN = 86;
const COV_MAX = 100;
const cx = (c: number) => SX0 + ((c - COV_MIN) / (COV_MAX - COV_MIN)) * (SX1 - SX0);
const segY = (i: number) => 76 + i * 40;
const TARGET_X = cx(95);

type View = "all" | "segments";

export default function ConformalDiagram() {
  const reduced = usePrefersReducedMotion();
  const uid = svgId(useId());
  const clip = `${uid}-band-clip`;

  const [view, setView] = useState<View>("all");
  const [hover, setHover] = useState<number | null>(null);

  /* One IntersectionObserver on the wrapper drives every entrance inside the
     SVG. `whileInView` on SVG children is unreliable — a node inside <defs>
     has no layout box at all, so it would never fire. */
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "-12% 0px" });
  const shown = reduced || inView;

  const legend =
    view === "all"
      ? [
          { label: "95% prediction band", color: TOKEN.ord2, shape: "band" as const },
          { label: "Covered outcome", color: TOKEN.muted, shape: "dot" as const },
          { label: "Outside the band", color: TOKEN.series1, shape: "dot" as const },
          { label: "Abstention region", color: TOKEN.canvas3, shape: "swatch" as const },
        ]
      : [
          { label: "Below target coverage", color: TOKEN.series1, shape: "dot" as const },
          { label: "At or above target", color: TOKEN.muted, shape: "dot" as const },
          { label: "95% target", color: TOKEN.axis, shape: "dashed" as const },
        ];

  return (
    <DiagramFrame
      title={
        view === "all"
          ? "Figure — conformal prediction sets at 95%"
          : "Figure — group-conditional coverage"
      }
      note="Schematic"
      minWidth={540}
      legend={legend}
      description={
        view === "all"
          ? "Every applicant gets an interval rather than a number, and the interval widens exactly where the model is least sure. A small, bounded fraction of true outcomes falls outside — that is the guarantee behaving, not breaking. The shaded tail is the decile the system abstains on."
          : "The same 95% aggregate coverage, split by applicant segment. Aggregate calibration looked healthy; Mondrian calibration shows a 9-point spread between the best- and worst-served groups."
      }
      footnote="Toggle the view to see what the headline number hides."
      controls={
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Coverage view"
        >
          <ViewButton active={view === "all"} onClick={() => setView("all")}>
            All applicants
          </ViewButton>
          <ViewButton active={view === "segments"} onClick={() => setView("segments")}>
            By segment
          </ViewButton>
        </div>
      }
    >
      <div ref={wrapRef} className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {view === "all" ? (
            <motion.div
              key="all"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE.outExpo }}
            >
              <svg
                viewBox={`0 0 ${VW} ${VH}`}
                className="h-auto w-full"
                role="img"
                aria-label="Coverage plot. Applicants are ranked left to right by model uncertainty; a shaded 95% prediction band widens toward the right. Most true outcomes sit inside the band; three fall outside. The rightmost decile is shaded as an abstention region routed to manual review."
                onPointerLeave={() => setHover(null)}
              >
                <title>95% conformal prediction band across ranked applicants</title>

                <defs>
                  <clipPath id={clip}>
                    <motion.rect
                      x={PX0}
                      y={0}
                      height={VH}
                      initial={{ width: reduced ? PX1 - PX0 : 0 }}
                      animate={{ width: shown ? PX1 - PX0 : 0 }}
                      transition={{ duration: 1.2, ease: EASE.outExpo }}
                    />
                  </clipPath>
                </defs>

                {/* Abstention region sits underneath everything — it is context. */}
                <rect
                  x={ABSTAIN_X}
                  y={PY0}
                  width={PX1 - ABSTAIN_X}
                  height={PY1 - PY0}
                  fill={TOKEN.canvas3}
                />
                <text
                  x={PX1}
                  y={40}
                  textAnchor="end"
                  fontSize={10.5}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink3}
                >
                  least-certain decile —
                </text>
                <text
                  x={PX1}
                  y={54}
                  textAnchor="end"
                  fontSize={10.5}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink3}
                >
                  abstain → manual review
                </text>

                {/* Recessive chrome. */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <g key={t}>
                    <line
                      x1={PX0}
                      y1={sy(t)}
                      x2={PX1}
                      y2={sy(t)}
                      stroke={TOKEN.grid}
                      strokeWidth={1}
                    />
                    <text
                      x={PX0 - 10}
                      y={sy(t) + 4}
                      textAnchor="end"
                      fontSize={10}
                      fontFamily="var(--font-mono)"
                      fill={TOKEN.ink3}
                    >
                      {t.toFixed(2)}
                    </text>
                  </g>
                ))}
                <line x1={PX0} y1={PY1} x2={PX1} y2={PY1} stroke={TOKEN.axis} strokeWidth={1.5} />
                <line x1={PX0} y1={PY0} x2={PX0} y2={PY1} stroke={TOKEN.axis} strokeWidth={1.5} />

                {/* The band. */}
                <g clipPath={`url(#${clip})`}>
                  <path d={BAND_PATH} fill={TOKEN.ord1} fillOpacity={0.45} />
                  <path
                    d={`M ${BAND_TOP.join(" L ")}`}
                    fill="none"
                    stroke={TOKEN.ord3}
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${[...BAND_BOTTOM].reverse().join(" L ")}`}
                    fill="none"
                    stroke={TOKEN.ord3}
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                </g>

                {/* Observed outcomes. */}
                <motion.g initial="hidden" animate={shown ? "show" : "hidden"}>
                  {POINTS.map((p) => (
                    <motion.circle
                      key={p.i}
                      cx={sx(p.i)}
                      cy={sy(p.truth)}
                      r={p.miss ? 5.5 : 4.5}
                      fill={p.miss ? TOKEN.series1 : TOKEN.muted}
                      stroke={TOKEN.surface}
                      strokeWidth={2}
                      variants={{
                        hidden: { opacity: 0, scale: 0.4 },
                        show: {
                          opacity: 1,
                          scale: 1,
                          transition: {
                            duration: reduced ? 0 : 0.45,
                            delay: reduced ? 0 : 0.35 + p.i * 0.016,
                            ease: EASE.outExpo,
                          },
                        },
                      }}
                      onPointerEnter={() => setHover(p.i)}
                    />
                  ))}
                </motion.g>

                {/* Hit targets larger than the marks. */}
                <g fill="transparent">
                  {POINTS.map((p) => (
                    <rect
                      key={p.i}
                      x={sx(p.i) - 6}
                      y={PY0}
                      width={12}
                      height={PY1 - PY0}
                      onPointerEnter={() => setHover(p.i)}
                    />
                  ))}
                </g>

                {/* Axis titles. */}
                <text
                  x={(PX0 + PX1) / 2}
                  y={372}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink3}
                >
                  APPLICANTS, RANKED BY MODEL UNCERTAINTY →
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
                  DEFAULT SCORE
                </text>

                {/* One direct label beats a second legend entry. */}
                <text
                  x={PX0 + 8}
                  y={50}
                  fontSize={11}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink2}
                >
                  95% prediction band · distribution-free
                </text>
                <text
                  x={(PX0 + PX1) / 2}
                  y={398}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink3}
                >
                  {MISSES.size} of {N} outcomes outside the band
                </text>
              </svg>
            </motion.div>
          ) : (
            <motion.div
              key="segments"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE.outExpo }}
            >
              <svg
                viewBox={`0 0 ${VW} ${VH}`}
                className="h-auto w-full"
                role="img"
                aria-label="Dot plot of empirical coverage by applicant segment. Segment A reaches 99 percent and Segment F only 90 percent, a nine-point spread around the 95 percent target line."
              >
                <title>Group-conditional coverage by applicant segment</title>

                {/* Chrome. */}
                {[88, 90, 92, 94, 96, 98, 100].map((c) => (
                  <g key={c}>
                    <line
                      x1={cx(c)}
                      y1={56}
                      x2={cx(c)}
                      y2={296}
                      stroke={TOKEN.grid}
                      strokeWidth={1}
                    />
                    <text
                      x={cx(c)}
                      y={314}
                      textAnchor="middle"
                      fontSize={10}
                      fontFamily="var(--font-mono)"
                      fill={TOKEN.ink3}
                    >
                      {c}
                    </text>
                  </g>
                ))}
                <line x1={SX0} y1={296} x2={SX1} y2={296} stroke={TOKEN.axis} strokeWidth={1.5} />

                {/* Target. */}
                <line
                  x1={TARGET_X}
                  y1={48}
                  x2={TARGET_X}
                  y2={296}
                  stroke={TOKEN.axis}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
                <text
                  x={TARGET_X}
                  y={38}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink2}
                >
                  95% TARGET
                </text>

                <motion.g initial="hidden" animate="show">
                  {SEGMENTS.map((s, i) => {
                    const below = s.coverage < 95;
                    const y = segY(i);
                    return (
                      <motion.g
                        key={s.label}
                        variants={{
                          hidden: { opacity: 0 },
                          show: {
                            opacity: 1,
                            transition: { duration: 0.45, delay: i * 0.08 },
                          },
                        }}
                      >
                        <text
                          x={SX0 - 14}
                          y={y + 4}
                          textAnchor="end"
                          fontSize={12}
                          fill={below ? TOKEN.ink : TOKEN.ink2}
                          fontWeight={below ? 600 : 400}
                        >
                          {s.label}
                        </text>
                        <line
                          x1={TARGET_X}
                          y1={y}
                          x2={cx(s.coverage)}
                          y2={y}
                          stroke={below ? TOKEN.series1 : TOKEN.muted}
                          strokeWidth={2}
                          strokeLinecap="round"
                        />
                        <circle
                          cx={cx(s.coverage)}
                          cy={y}
                          r={6}
                          fill={below ? TOKEN.series1 : TOKEN.muted}
                          stroke={TOKEN.surface}
                          strokeWidth={2}
                        />
                        <text
                          x={cx(s.coverage) + (below ? -16 : 16)}
                          y={y + 4}
                          textAnchor={below ? "end" : "start"}
                          fontSize={11}
                          fontFamily="var(--font-mono)"
                          fill={TOKEN.ink2}
                        >
                          {s.coverage}%
                        </text>
                      </motion.g>
                    );
                  })}
                </motion.g>

                {/* The finding: a bracket spanning best to worst. */}
                <g>
                  <path
                    d={`M ${cx(90)} 336 L ${cx(90)} 344 L ${cx(99)} 344 L ${cx(99)} 336`}
                    fill="none"
                    stroke={TOKEN.ink3}
                    strokeWidth={1.5}
                  />
                  <text
                    x={(cx(90) + cx(99)) / 2}
                    y={366}
                    textAnchor="middle"
                    fontSize={12.5}
                    fontWeight={600}
                    fontFamily="var(--font-display)"
                    fill={TOKEN.ink}
                  >
                    9-point coverage gap
                  </text>
                  <text
                    x={(cx(90) + cx(99)) / 2}
                    y={384}
                    textAnchor="middle"
                    fontSize={11}
                    fontFamily="var(--font-mono)"
                    fill={TOKEN.ink3}
                  >
                    invisible to aggregate calibration
                  </text>
                </g>

                <text
                  x={(SX0 + SX1) / 2}
                  y={406}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="var(--font-mono)"
                  fill={TOKEN.ink3}
                >
                  EMPIRICAL COVERAGE (%)
                </text>
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {view === "all" && hover !== null && (
          <SvgTooltip
            x={sx(hover)}
            y={sy(POINTS[hover].truth) - 8}
            viewWidth={VW}
            viewHeight={VH}
          >
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
              applicant #{hover + 1}
            </span>
            <span className="tabular mt-0.5 block text-ink-2">
              interval{" "}
              {Math.max(0, POINTS[hover].centre - POINTS[hover].half).toFixed(2)} –{" "}
              {Math.min(1, POINTS[hover].centre + POINTS[hover].half).toFixed(2)}
            </span>
            <span className="tabular block text-ink-2">
              outcome {POINTS[hover].truth.toFixed(2)}
            </span>
            <span
              className={`mt-1 block font-medium ${
                POINTS[hover].miss ? "text-violet-700" : "text-ink-3"
              }`}
            >
              {POINTS[hover].miss ? "outside the band" : "covered"}
            </span>
          </SvgTooltip>
        )}
      </div>
    </DiagramFrame>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-cursor="link"
      className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
        active
          ? "bg-violet-700 text-white"
          : "bg-white/70 text-ink-2 ring-1 ring-violet-200 hover:ring-violet-400"
      }`}
    >
      {children}
    </button>
  );
}
