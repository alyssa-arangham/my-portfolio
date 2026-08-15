"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { experience } from "@/content/resume";
import { Container, EyebrowLabel, Section } from "@/components/ui/primitives";
import KineticText from "@/components/fx/KineticText";
import Reveal from "@/components/fx/Reveal";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import TimelineEntry from "./TimelineEntry";

/**
 * The spine and its scroll-linked fill.
 *
 * The fill is a `scaleY` on a gradient the full height of the list, sprung so
 * it trails the scroll slightly instead of snapping — the lag is what makes it
 * read as a moving read-head rather than a progress bar. Under reduced motion
 * the spine is simply drawn complete; an empty spine would be a worse default
 * than a full one.
 */
export default function Timeline() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 72%", "end 78%"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.4,
  });

  const headTop = useTransform(smooth, (v) => `${v * 100}%`);
  const headOpacity = useTransform(smooth, [0, 0.02, 0.97, 1], [0, 1, 1, 0]);

  const fillScaleY = reduced ? 1 : smooth;

  return (
    <Section id="timeline">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <EyebrowLabel index="02.2">The timeline</EyebrowLabel>
            {/* KineticText handles the accessible name via aria-label. */}
            <KineticText
              as="h2"
              onScroll
              text="Most recent first"
              className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.7rem)] font-semibold leading-tight text-ink"
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
            Hover or tap a chapter to open it
          </p>
        </div>

        {/* The spine lives outside the <ol> so `space-y` cannot give it a
            phantom leading gap and desync it from the first node. */}
        <div className="relative mt-12 sm:mt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-[11px] w-px [mask-image:linear-gradient(to_bottom,transparent,#000_4%,#000_95%,transparent)] lg:left-1/2 lg:-translate-x-1/2"
          >
            <div className="absolute inset-0 bg-violet-200/85" />
            <motion.div
              style={{ scaleY: fillScaleY }}
              className="absolute inset-0 origin-top bg-gradient-to-b from-violet-700 via-neon to-violet-400"
            />
            {/* The read-head. Motion drives `top`/`opacity` on the outer node
                and the centering translate lives on an inner plain div, so
                Framer can never take ownership of `transform` and undo it. */}
            {!reduced && (
              <motion.div
                style={{ top: headTop, opacity: headOpacity }}
                className="absolute left-0 h-0 w-px"
              >
                <div className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon shadow-[0_0_18px_5px_rgba(168,85,247,0.5)]" />
              </motion.div>
            )}
          </div>

          <ol ref={listRef} className="relative space-y-14 lg:space-y-24">
            {experience.map((job, i) => (
              <TimelineEntry key={job.id} job={job} index={i} />
            ))}
          </ol>
        </div>

        <Reveal delay={0.1} className="mt-14 lg:mt-20">
          <p className="text-center font-mono text-[10px] uppercase tracking-[0.18em] text-ink-4">
            Start of the record · {experience[experience.length - 1].period.split(" — ")[0]}
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
