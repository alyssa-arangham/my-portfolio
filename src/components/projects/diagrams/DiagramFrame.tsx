"use client";

import type { ReactNode } from "react";

/**
 * Shared chrome for every project diagram.
 *
 * Why a frame component: the five figures use wildly different geometry but
 * must read as one family — same caption rhythm, same legend grammar, same
 * "this is a schematic" honesty tag. Centralising it also guarantees the
 * horizontal-scroll container is applied consistently, so a wide figure
 * scrolls inside its own card instead of blowing out the page on a 360px
 * phone.
 */

export type LegendEntry = {
  label: string;
  /** A CSS colour — always a design token, never a literal hex. */
  color: string;
  shape?: "line" | "dashed" | "dot" | "swatch" | "band";
};

export default function DiagramFrame({
  title,
  /** Long-form alternative text; also the figure's spoken description. */
  description,
  legend,
  /** Small honesty tag, e.g. "Schematic". */
  note,
  /** Minimum px width before the figure starts scrolling horizontally. */
  minWidth = 560,
  children,
  controls,
  footnote,
}: {
  title: string;
  description: string;
  legend?: LegendEntry[];
  note?: string;
  minWidth?: number;
  children: ReactNode;
  controls?: ReactNode;
  footnote?: string;
}) {
  return (
    <figure className="flex h-full flex-col">
      {/* ---- Header: what the figure is, and how literally to take it ---- */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="label-mono">{title}</span>
        {note && (
          <span className="rounded-full bg-canvas-3/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
            {note}
          </span>
        )}
      </div>

      {legend && legend.length > 0 && (
        <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {legend.map((entry) => (
            <li
              key={entry.label}
              className="flex items-center gap-2 text-[11px] leading-none text-ink-2"
            >
              <LegendMark entry={entry} />
              {entry.label}
            </li>
          ))}
        </ul>
      )}

      {/* ---- The figure itself ------------------------------------------- */}
      {/* `min-w-0` is load-bearing: a flex item defaults to `min-width: auto`,
          which would let this container grow to its 540px child instead of
          scrolling — and push the whole page sideways on a 360px phone. */}
      <div
        className="-mx-1 mt-4 min-w-0 flex-1 overflow-x-auto overflow-y-hidden px-1 pb-1"
        data-cursor="drag"
      >
        <div style={{ minWidth }} className="relative">
          {children}
        </div>
      </div>

      {controls && <div className="mt-4">{controls}</div>}

      <figcaption className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
        {description}
        {footnote && (
          <span className="mt-1 block text-[11.5px] text-ink-4">{footnote}</span>
        )}
      </figcaption>
    </figure>
  );
}

function LegendMark({ entry }: { entry: LegendEntry }) {
  const { color, shape = "line" } = entry;

  if (shape === "dot") {
    return (
      <span
        aria-hidden
        className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-surface"
        style={{ background: color }}
      />
    );
  }
  if (shape === "swatch") {
    return (
      <span
        aria-hidden
        className="h-3 w-3 shrink-0 rounded-[3px]"
        style={{ background: color }}
      />
    );
  }
  if (shape === "band") {
    return (
      <span
        aria-hidden
        className="h-3 w-5 shrink-0 rounded-[3px] opacity-45"
        style={{ background: color }}
      />
    );
  }
  if (shape === "dashed") {
    return (
      <span
        aria-hidden
        className="h-0.5 w-5 shrink-0 rounded-full"
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 8px)`,
        }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="h-0.5 w-5 shrink-0 rounded-full"
      style={{ background: color }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Shared SVG helpers                                                        */
/* -------------------------------------------------------------------------- */

/** Design tokens, resolved at paint time so the figures stay themeable. */
export const TOKEN = {
  series1: "var(--color-series-1)",
  series2: "var(--color-series-2)",
  series3: "var(--color-series-3)",
  ord1: "var(--color-ord-1)",
  ord2: "var(--color-ord-2)",
  ord3: "var(--color-ord-3)",
  ord4: "var(--color-ord-4)",
  ord5: "var(--color-ord-5)",
  muted: "var(--color-muted-mark)",
  grid: "var(--color-grid)",
  axis: "var(--color-axis)",
  ink: "var(--color-ink)",
  ink2: "var(--color-ink-2)",
  ink3: "var(--color-ink-3)",
  ink4: "var(--color-ink-4)",
  surface: "var(--color-surface)",
  canvas2: "var(--color-canvas-2)",
  canvas3: "var(--color-canvas-3)",
} as const;

export const ORD_RAMP = [
  TOKEN.ord1,
  TOKEN.ord2,
  TOKEN.ord3,
  TOKEN.ord4,
  TOKEN.ord5,
] as const;

/**
 * React's `useId` emits colons, which are hostile inside `url(#…)` references.
 * Strip them so marker/pattern/clip ids stay valid everywhere.
 */
export function svgId(raw: string) {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Quantise a derived coordinate.
 *
 * `Math.sin` is implementation-defined: Node and V8-in-Chrome disagree in the
 * last few bits, which is enough to make a server-rendered `cy="164.0987673277"`
 * differ from the client's and blow up hydration. Every figure's synthetic data
 * goes through here so the two agree exactly.
 */
export function q(n: number, precision = 6) {
  const f = 10 ** precision;
  return Math.round(n * f) / f;
}

/** A tooltip that floats above a point given in *viewBox* coordinates. */
export function SvgTooltip({
  x,
  y,
  viewWidth,
  viewHeight,
  children,
}: {
  x: number;
  y: number;
  viewWidth: number;
  viewHeight: number;
  children: ReactNode;
}) {
  /* The SVG scales uniformly (width:100%, auto height), so viewBox fractions
     map straight onto container percentages. */
  return (
    <div
      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
      style={{ left: `${(x / viewWidth) * 100}%`, top: `${(y / viewHeight) * 100}%` }}
    >
      <div className="glass-strong mb-2 w-max max-w-[15rem] rounded-xl px-3 py-2 text-left text-[11.5px] leading-snug text-ink-2 shadow-lift">
        {children}
      </div>
    </div>
  );
}
