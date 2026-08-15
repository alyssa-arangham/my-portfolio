"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { projects } from "@/content/resume";
import { Chip, Container, GlassCard, Section } from "@/components/ui/primitives";
import { EASE } from "@/lib/motion";
import { LabPanel } from "@/components/research/LabChrome";

/**
 * INTERACTIVE EXPLAINER — the sparsity dial.
 *
 * A k-sparse autoencoder keeps only the k largest feature activations per
 * token. Turn k up and reconstruction improves; turn it up far enough and the
 * dictionary goes dense and polysemantic again — you have rebuilt the problem
 * you set out to decompose. That shape is exactly the trade-off the sparse
 * autoencoder project documented, which is why this widget exists here.
 *
 * IMPORTANT: the curves below are closed-form illustrative functions chosen to
 * have the right *shape*. They are not measured output, and the UI says so in
 * three places. Nothing here is presented as a result.
 */

const SAE = projects.find((p) => p.id === "sparse-autoencoder");

const K_MIN = 1;
const K_MAX = 64;
const PRESETS = [2, 8, 24, 64];

/** Saturating gain: each extra active feature buys less reconstruction. */
const fidelity = (k: number) => 1 - 0.86 * Math.exp(-k / 11);
/** Monosemanticity decays as features are forced to share the budget. */
const monosemanticity = (k: number) => 0.97 / (1 + Math.pow(k / 9, 1.25));

/**
 * A fixed, deterministic activation spectrum — the same "token" every time, so
 * moving the dial changes only what is kept, never what is measured.
 */
const SPECTRUM = Array.from({ length: K_MAX }, (_, i) => {
  const decay = Math.exp(-i / 18);
  const jitter = 0.55 + 0.45 * Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
  return decay * jitter;
}).sort((a, b) => b - a);

const SPECTRUM_MAX = SPECTRUM[0];

/** Plain-language reading of where the dial currently sits. */
function verdict(k: number) {
  if (k <= 4)
    return "Very sparse. Whatever fires is nameable — but most of the signal is being thrown away.";
  if (k <= 14)
    return "The interesting band. Features stay separable while reconstruction is already respectable.";
  if (k <= 32)
    return "Reconstruction is winning. Features begin to split, and one concept starts arriving as several.";
  return "Near-perfect reconstruction, dense and polysemantic — the original problem, rebuilt.";
}

const pct = (v: number) => Math.round(v * 100);

/* -------------------------------------------------------------------------- */

export default function SparsityLab() {
  const [k, setK] = useState(8);

  const fid = fidelity(k);
  const mono = monosemanticity(k);

  return (
    <Section id="demo" className="relative">
      <div
        aria-hidden
        className="cursor-spotlight pointer-events-none absolute inset-0 -z-10"
      />

      <Container size="wide">
        <LabPanel
          index="03"
          label="Interactive"
          title="The sparsity dial: reconstruction against interpretability"
          aside="LIVE CONTROL"
          standfirst={
            <>
              Move the dial. Two things move with it, in opposite directions —
              which is the whole difficulty of interpretability work in one
              gesture.
            </>
          }
        >
          <GlassCard strong className="p-5 sm:p-8">
            {/* --- Provenance, stated up front --------------------------- */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <Chip>Illustrative demo</Chip>
              <p className="text-xs leading-snug text-ink-3">
                Synthetic curves, chosen for shape. Not measured experimental
                output.
              </p>
              {SAE && (
                <Link
                  href={`/projects#${SAE.id}`}
                  data-cursor="view"
                  data-cursor-label={`Read ${SAE.title}`}
                  className="group/link ml-auto inline-flex items-baseline gap-2 font-mono text-[11px] text-violet-700 transition-colors hover:text-violet-500"
                >
                  <span>The real experiment</span>
                  <span
                    aria-hidden
                    className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/link:translate-x-1"
                  >
                    &rarr;
                  </span>
                </Link>
              )}
            </div>

            <div
              aria-hidden
              className="mt-5 h-px bg-gradient-to-r from-violet-200 to-transparent"
            />

            {/* --- The control ------------------------------------------- */}
            <div className="mt-7 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-end sm:gap-10">
              <div>
                <div className="label-mono">Active features / token</div>
                <div className="tabular mt-1 font-display text-[clamp(2.4rem,5vw,3.4rem)] font-semibold leading-none text-ink">
                  k&thinsp;=&thinsp;{k}
                </div>
              </div>

              <div>
                <label htmlFor="sparsity-k" className="label-mono">
                  Sparsity dial
                </label>
                <input
                  id="sparsity-k"
                  type="range"
                  min={K_MIN}
                  max={K_MAX}
                  step={1}
                  value={k}
                  onChange={(e) => setK(Number(e.target.value))}
                  data-cursor="drag"
                  aria-valuetext={`k equals ${k}. Illustrative reconstruction fidelity ${pct(
                    fid
                  )} percent, monosemantic features ${pct(mono)} percent.`}
                  style={{ accentColor: "var(--color-violet-600)" }}
                  className="mt-3 h-6 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-violet-600 [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-canvas-3 [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-canvas-3 [&::-webkit-slider-thumb]:mt-[-5px] [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-600 [&::-webkit-slider-thumb]:shadow-[0_2px_8px_-2px_rgba(109,40,217,0.65)]"
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="label-mono text-[10px] text-ink-4">Jump to</span>
                  {PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setK(preset)}
                      aria-pressed={k === preset}
                      className={`tabular rounded-full px-3 py-1 font-mono text-[11px] ring-1 transition-all duration-300 ${
                        k === preset
                          ? "bg-violet-600 text-white ring-violet-600"
                          : "bg-white/70 text-ink-2 ring-violet-200 hover:ring-violet-400"
                      }`}
                    >
                      k={preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* --- Dictionary spectrum ------------------------------------ */}
            <SpectrumStrip k={k} />

            {/* --- Trade-off curves + meters ------------------------------ */}
            <div className="mt-9 grid gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <TradeoffChart k={k} />
              </div>

              <div className="flex flex-col justify-center gap-6 lg:col-span-5">
                <Meter
                  label="Reconstruction fidelity"
                  value={fid}
                  color="var(--color-series-1)"
                  note="How much of the residual stream survives the round trip."
                />
                <Meter
                  label="Monosemantic features"
                  value={mono}
                  color="var(--color-series-2)"
                  note="Share of features a human could give one name to."
                />

                <motion.p
                  key={verdict(k)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE.outExpo }}
                  className="border-l-2 border-violet-300 pl-4 text-sm leading-relaxed text-ink-2"
                >
                  {verdict(k)}
                </motion.p>
              </div>
            </div>

            {/* --- The tie back to real work ------------------------------- */}
            {SAE && (
              <p className="mt-8 border-t border-violet-200/70 pt-5 text-sm leading-relaxed text-ink-3">
                This is the shape behind the negative result logged in{" "}
                <Link
                  href={`/projects#${SAE.id}`}
                  className="text-violet-700 underline decoration-violet-300 underline-offset-4 transition-colors hover:text-violet-500"
                >
                  {SAE.title}
                </Link>
                : reconstruction fidelity improving while interpretability
                degraded. Worth writing down precisely because it is the
                inconvenient direction.
              </p>
            )}
          </GlassCard>
        </LabPanel>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Width measurement                                                         */
/* -------------------------------------------------------------------------- */

/* Layout effect on the client, plain effect on the server — measuring before
   paint is what stops the SVG rendering once at the fallback width and then
   snapping. `useLayoutEffect` on the server would warn. */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Renders SVG at 1 viewBox unit per CSS pixel. Without this the same chart is
 * unreadable at 360px and cartoonish at 1600px, because a scaled viewBox
 * scales the type along with the geometry.
 */
function useMeasuredWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, width };
}

/* -------------------------------------------------------------------------- */
/*  Dictionary spectrum                                                       */
/* -------------------------------------------------------------------------- */

const STRIP_H = 104;

function SpectrumStrip({ k }: { k: number }) {
  const { ref, width } = useMeasuredWidth();
  const W = Math.max(width || 560, 240);

  const slot = W / K_MAX;
  const barW = Math.max(slot - 1.6, 1.4);
  const baseline = STRIP_H - 22;
  const cutX = k * slot;

  return (
    <div className="mt-9">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="label-mono">
          Dictionary activations, one token, sorted
        </span>
        <div className="flex items-center gap-4">
          <LegendSwatch color="var(--color-series-1)" label={`Kept (${k})`} />
          <LegendSwatch
            color="var(--color-muted-mark)"
            label={`Zeroed (${K_MAX - k})`}
          />
        </div>
      </div>

      <div ref={ref} className="mt-3" style={{ height: STRIP_H }}>
        <svg
          width="100%"
          height={STRIP_H}
          viewBox={`0 0 ${W} ${STRIP_H}`}
          role="img"
          aria-label={`Sorted activation spectrum of 64 candidate features. The largest ${k} are kept; the remaining ${
            K_MAX - k
          } are set to zero.`}
        >
          <line
            x1={0}
            y1={baseline}
            x2={W}
            y2={baseline}
            className="stroke-axis"
            strokeWidth={1}
          />

          {SPECTRUM.map((mag, i) => {
            const kept = i < k;
            const h = Math.max(mag * (baseline - 8), 2);
            return (
              <rect
                key={i}
                x={i * slot + (slot - barW) / 2}
                y={baseline - h}
                width={barW}
                height={h}
                rx={Math.min(barW / 2, 1.5)}
                className={kept ? "fill-series-1" : "fill-muted-mark"}
                style={{
                  opacity: kept ? 0.42 + 0.58 * (mag / SPECTRUM_MAX) : 0.32,
                  transition:
                    "fill 340ms cubic-bezier(0.16,1,0.3,1), opacity 340ms cubic-bezier(0.16,1,0.3,1)",
                }}
              />
            );
          })}

          {/* The cut. Translated rather than re-laid-out so it glides. */}
          <g
            style={{
              transform: `translateX(${cutX}px)`,
              transformBox: "view-box",
              transition: "transform 340ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            <line
              x1={0}
              y1={4}
              x2={0}
              y2={baseline + 4}
              className="stroke-violet-600"
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
            <circle cx={0} cy={4} r={3} className="fill-violet-600" />
          </g>

          <text
            x={0}
            y={STRIP_H - 5}
            className="fill-ink-4 font-mono text-[10px]"
            style={{ letterSpacing: "0.06em" }}
          >
            rank 1
          </text>
          <text
            x={W}
            y={STRIP_H - 5}
            textAnchor="end"
            className="fill-ink-4 font-mono text-[10px]"
            style={{ letterSpacing: "0.06em" }}
          >
            rank 64
          </text>
        </svg>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Trade-off chart                                                           */
/* -------------------------------------------------------------------------- */

const CHART_H = 226;
const PAD = { top: 16, right: 14, bottom: 30, left: 40 };
const X_TICKS = [1, 8, 16, 32, 48, 64];

function TradeoffChart({ k }: { k: number }) {
  const { ref, width } = useMeasuredWidth();
  const W = Math.max(width || 560, 260);

  const plotW = W - PAD.left - PAD.right;
  const plotH = CHART_H - PAD.top - PAD.bottom;

  const x = useMemo(
    () => (kv: number) => PAD.left + ((kv - K_MIN) / (K_MAX - K_MIN)) * plotW,
    [plotW]
  );
  const y = useMemo(
    () => (v: number) => PAD.top + (1 - v) * plotH,
    [plotH]
  );

  const paths = useMemo(() => {
    const build = (f: (n: number) => number) =>
      Array.from({ length: K_MAX }, (_, i) => {
        const kv = i + 1;
        return `${i === 0 ? "M" : "L"}${x(kv).toFixed(2)},${y(f(kv)).toFixed(2)}`;
      }).join(" ");
    return { fid: build(fidelity), mono: build(monosemanticity) };
  }, [x, y]);

  const markerX = x(k);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="label-mono">Trade-off, illustrative</span>
        <div className="flex flex-wrap items-center gap-4">
          <LegendSwatch color="var(--color-series-1)" label="Reconstruction" />
          <LegendSwatch color="var(--color-series-2)" label="Monosemanticity" />
        </div>
      </div>

      <div ref={ref} className="mt-3" style={{ height: CHART_H }}>
        <svg
          width="100%"
          height={CHART_H}
          viewBox={`0 0 ${W} ${CHART_H}`}
          role="img"
          aria-label={`Illustrative curves. As k rises from 1 to 64, reconstruction fidelity rises from ${pct(
            fidelity(1)
          )} to ${pct(fidelity(K_MAX))} percent while monosemantic features fall from ${pct(
            monosemanticity(1)
          )} to ${pct(monosemanticity(K_MAX))} percent.`}
        >
          {/* Gridlines, then the baseline in a slightly stronger tone. */}
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <line
              key={v}
              x1={PAD.left}
              y1={y(v)}
              x2={W - PAD.right}
              y2={y(v)}
              className={v === 0 ? "stroke-axis" : "stroke-grid"}
              strokeWidth={1}
            />
          ))}

          {[0, 0.5, 1].map((v) => (
            <text
              key={v}
              x={PAD.left - 8}
              y={y(v) + 3.5}
              textAnchor="end"
              className="fill-ink-4 font-mono text-[10px]"
            >
              {pct(v)}%
            </text>
          ))}

          {X_TICKS.map((tick) => (
            <text
              key={tick}
              x={x(tick)}
              y={CHART_H - 10}
              textAnchor="middle"
              className="fill-ink-4 font-mono text-[10px]"
            >
              {tick}
            </text>
          ))}
          {/* Marker rail — moves with the dial. */}
          <g
            style={{
              transform: `translateX(${markerX}px)`,
              transformBox: "view-box",
              transition: "transform 260ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            <line
              x1={0}
              y1={PAD.top - 6}
              x2={0}
              y2={CHART_H - PAD.bottom}
              className="stroke-axis"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          </g>

          <path
            d={paths.fid}
            className="fill-none stroke-series-1"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={paths.mono}
            className="fill-none stroke-series-2"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Read-off dots. Transitioned by transform so they glide the curve. */}
          <g
            style={{
              transform: `translate(${markerX}px, ${y(fidelity(k))}px)`,
              transformBox: "view-box",
              transition: "transform 260ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            <circle r={5.5} className="fill-white stroke-series-1" strokeWidth={2.5} />
          </g>
          <g
            style={{
              transform: `translate(${markerX}px, ${y(monosemanticity(k))}px)`,
              transformBox: "view-box",
              transition: "transform 260ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            <circle r={5.5} className="fill-white stroke-series-2" strokeWidth={2.5} />
          </g>
        </svg>
      </div>

      <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-ink-4">
        k — active features per token
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Small parts                                                               */
/* -------------------------------------------------------------------------- */

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className="h-2.5 w-2.5 rounded-full"
        style={{ background: color }}
      />
      <span className="font-mono text-[11px] text-ink-3">{label}</span>
    </span>
  );
}

function Meter({
  label,
  value,
  color,
  note,
}: {
  label: string;
  value: number;
  color: string;
  note: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="label-mono">{label}</span>
        <span className="tabular font-display text-2xl font-semibold leading-none text-ink">
          {pct(value)}%
        </span>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-canvas-3">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct(value)}%`,
            background: color,
            transition: "width 340ms cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </div>
      <p className="mt-2 text-xs leading-snug text-ink-3">{note}</p>
    </div>
  );
}
