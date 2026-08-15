"use client";

import { ambientSkills } from "./aboutContent";

/**
 * Atmosphere, not information: the technologies that recur across the résumé's
 * job stacks, drifting in the margins behind the narrative.
 *
 * Deliberately `aria-hidden` and `-z-10` — every one of these names is stated
 * properly elsewhere on the site, so nothing is lost by hiding it from
 * assistive tech or from viewports too narrow to have margins to spare.
 *
 * The float is the shared `.animate-float-slow` keyframe, which owns
 * `transform`; per-chip variation therefore comes from duration/delay only,
 * and CSS already stops the animation under `prefers-reduced-motion`.
 */

type Slot = {
  /** Percentage insets. Kept to the outer edges so the copy column stays clear. */
  top: string;
  left?: string;
  right?: string;
  duration: number;
  delay: number;
  /** Nearer chips read slightly stronger — a cheap depth cue. */
  opacity: number;
};

const SLOTS: Slot[] = [
  { top: "3%", left: "1%", duration: 8.5, delay: 0, opacity: 0.55 },
  { top: "13%", right: "2%", duration: 7.2, delay: -1.8, opacity: 0.4 },
  { top: "26%", left: "4%", duration: 9.4, delay: -3.1, opacity: 0.45 },
  { top: "37%", right: "5%", duration: 8.1, delay: -0.9, opacity: 0.6 },
  { top: "51%", left: "1.5%", duration: 10.2, delay: -4.2, opacity: 0.38 },
  { top: "63%", right: "1%", duration: 7.8, delay: -2.4, opacity: 0.5 },
  { top: "76%", left: "5%", duration: 9.1, delay: -5.5, opacity: 0.42 },
  { top: "88%", right: "6%", duration: 8.8, delay: -1.2, opacity: 0.55 },
];

/**
 * Evenly-spaced subset of the slot table. Taking the first N would crowd every
 * chip into the top of a short section, so the picks are spread end to end.
 */
function pickSlots(count: number): Slot[] {
  const total = SLOTS.length;
  if (count >= total || count < 1) return SLOTS;
  if (count === 1) return [SLOTS[0]];

  return Array.from(
    { length: count },
    (_, i) => SLOTS[Math.round((i * (total - 1)) / (count - 1))]
  );
}

export default function FloatingSkills({
  /** Where to start reading `ambientSkills`, so two fields never show the same
      names on the same page. */
  offset = 0,
  /** How many slots to fill — shorter sections take fewer. */
  count = SLOTS.length,
}: {
  offset?: number;
  count?: number;
} = {}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 hidden select-none lg:block"
    >
      {pickSlots(count).map((slot, index) => {
        const label = ambientSkills[(index + offset) % ambientSkills.length];
        if (!label) return null;

        return (
          <span
            key={`${label}-${index}`}
            className="animate-float-slow absolute whitespace-nowrap rounded-full border border-violet-200/70 bg-white/55 px-3 py-1 font-mono text-[10px] tracking-wide text-ink-3 shadow-glass backdrop-blur-sm"
            style={{
              top: slot.top,
              left: slot.left,
              right: slot.right,
              opacity: slot.opacity,
              animationDuration: `${slot.duration}s`,
              animationDelay: `${slot.delay}s`,
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}
