"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import type { Job } from "@/content/resume";
import { Chip, TechChip } from "@/components/ui/primitives";
import TiltCard from "@/components/fx/TiltCard";
import {
  useFinePointer,
  usePrefersReducedMotion,
} from "@/hooks/usePointerCapabilities";
import { EASE, VIEWPORT } from "@/lib/motion";
import RoleBlock from "./RoleBlock";
import TimelineNode from "./TimelineNode";

/**
 * One company on the timeline: a spine marker plus a card that alternates
 * sides on desktop and stacks to the right of the spine on mobile.
 *
 * Expansion model — the click toggle is the real control (a `<button>` with
 * `aria-expanded`, so keyboard and touch both work); hover is layered on top
 * and only wired up on a fine pointer. On touch a stray `pointerleave` while
 * scrolling would otherwise slam the card shut mid-read.
 *
 * `pinned` is tri-state on purpose: `null` means "no manual decision — follow
 * the pointer", so a click can override hover in either direction and control
 * hands back when the pointer leaves.
 */
export default function TimelineEntry({ job, index }: { job: Job; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();

  const [pinned, setPinned] = useState<boolean | null>(null);
  const [hovering, setHovering] = useState(false);
  const expanded = pinned ?? (fine && hovering);

  const onLeft = index % 2 === 0;
  const side = onLeft ? "left" : "right";
  const panelIds = job.roles.map((_, i) => `${job.id}-role-${i}`);
  const bulletCount = job.roles.reduce((n, role) => n + role.bullets.length, 0);

  const hoverHandlers = fine
    ? {
        onPointerEnter: () => setHovering(true),
        onPointerLeave: () => {
          setHovering(false);
          setPinned(null);
        },
      }
    : {};

  return (
    <li
      ref={ref}
      className="relative pl-10 sm:pl-12 lg:grid lg:grid-cols-[1fr_4.5rem_1fr] lg:items-start lg:pl-0"
    >
      <div className="absolute left-0 top-8 lg:static lg:col-start-2 lg:row-start-1 lg:flex lg:justify-center lg:pt-8">
        <TimelineNode active={inView} current={job.current} reduced={reduced} side={side} />
      </div>

      <div
        {...hoverHandlers}
        data-cursor="view"
        data-cursor-label={expanded ? "Collapse chapter" : "Expand chapter"}
        className={
          onLeft
            ? "lg:col-start-1 lg:row-start-1 lg:pr-5"
            : "lg:col-start-3 lg:row-start-1 lg:pl-5"
        }
      >
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(7px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={VIEWPORT}
          transition={{ duration: 0.8, ease: EASE.outExpo }}
        >
          <TiltCard max={3.5} scale={1.006}>
            <article className="edge-light glass-strong relative overflow-hidden rounded-[22px] p-5 sm:p-7">
              {/* Ambient bloom that warms as the card opens. */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-neon blur-3xl"
                initial={false}
                animate={{ opacity: expanded ? 0.18 : 0.07 }}
                transition={{ duration: 0.6, ease: EASE.outExpo }}
              />

              <header className="relative flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                      {job.company}
                    </h3>
                    {job.current && (
                      <Chip tone="violet">
                        <span
                          aria-hidden
                          className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-series-3"
                        />
                        Present
                      </Chip>
                    )}
                  </div>
                  <p className="mt-1.5 text-[13px] leading-snug text-ink-3">{job.domain}</p>
                </div>

                <div className="shrink-0 sm:text-right">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-2">
                    {job.period}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-ink-4">{job.location}</div>
                </div>
              </header>

              <p className="relative mt-4 text-[15px] leading-relaxed text-ink-2">
                {job.chapter}
              </p>

              <div className="relative mt-6 space-y-6">
                {job.roles.map((role, i) => (
                  <RoleBlock
                    key={panelIds[i]}
                    role={role}
                    panelId={panelIds[i]}
                    expanded={expanded}
                    reduced={reduced}
                    showConnector={i < job.roles.length - 1}
                  />
                ))}
              </div>

              <div className="relative mt-6 flex flex-wrap gap-1.5">
                {job.stack.map((tech, i) => (
                  <TechChip key={tech} index={i}>
                    {tech}
                  </TechChip>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPinned(!expanded)}
                aria-expanded={expanded}
                aria-controls={panelIds.join(" ")}
                data-cursor="link"
                className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-2 ring-1 ring-violet-200 transition-colors hover:text-violet-700 hover:ring-violet-400"
              >
                <span>
                  {expanded ? "Collapse" : `Read the work · ${bulletCount}`}
                </span>
                <motion.svg
                  aria-hidden
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  animate={{ rotate: expanded ? 180 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.4, ease: EASE.outExpo }}
                >
                  <path
                    d="m6 9 6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              </button>
            </article>
          </TiltCard>
        </motion.div>
      </div>
    </li>
  );
}
