"use client";

import { skillCategories } from "@/content/resume";

/**
 * A continuously scrolling strip of the actual stack — three names from each of
 * the eight skill domains, in resume order.
 *
 * The track is two identical halves; `@keyframes marquee` translates it by
 * exactly -50%, so the loop is seamless. Each half carries its own trailing gap
 * (`pr-10`) — without that, the seam is one gap short and the strip visibly
 * hitches once per cycle. Hovering pauses it so the names are readable, and
 * globals.css already stops the animation under reduced motion.
 */

const TECHNOLOGIES = skillCategories.flatMap((category) =>
  category.skills.slice(0, 3).map((skill) => skill.name)
);

function Half({ hidden }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden}
      className="flex shrink-0 items-center gap-10 pr-10"
    >
      {TECHNOLOGIES.map((name) => (
        <li key={name} className="flex items-center gap-10">
          <span className="whitespace-nowrap font-mono text-[13px] tracking-wide text-ink-2">
            {name}
          </span>
          <span
            aria-hidden
            className="h-1 w-1 shrink-0 rotate-45 bg-violet-400"
          />
        </li>
      ))}
    </ul>
  );
}

export default function TechMarquee() {
  return (
    <section
      aria-label="Core technologies"
      className="group relative overflow-hidden border-y border-violet-200/70 bg-surface-soft/70 py-5 backdrop-blur-sm [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]"
    >
      <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
        <Half />
        <Half hidden />
      </div>
    </section>
  );
}
