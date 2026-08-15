"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import KineticText from "@/components/fx/KineticText";
import Reveal from "@/components/fx/Reveal";
import { Container, EyebrowLabel, Section, TechChip } from "@/components/ui/primitives";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE, SPRING } from "@/lib/motion";
import { milestones, type Milestone } from "./aboutContent";

/**
 * The arc, drawn forwards.
 *
 * A single rail runs the height of the list and fills as you scroll, with a
 * travelling head marking the reading position. Each milestone's own marker
 * ignites when it crosses the middle of the viewport, so the line and the
 * markers resolve together rather than fighting each other.
 *
 * Geometry note: the marker column is 1.75rem (28px) wide, so the rail sits at
 * left:13px with a 2px width — dead centre at 14px. Every offset below is
 * derived from those two numbers.
 */

const RAIL_LEFT = "13px";
const MARKER_CENTRE = "14px";

export default function CareerTimeline() {
  const railRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  /* Progress is measured against a point ~three-quarters down the viewport, so
     the head sits just below whatever the reader is currently looking at. */
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 78%", "end 72%"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 30,
    mass: 0.35,
  });

  const headTop = useTransform(progress, (value) => `${Math.min(1, Math.max(0, value)) * 100}%`);
  /* Fade the head out at both ends so it never floats past the rail's caps. */
  const headOpacity = useTransform(progress, [0, 0.03, 0.96, 1], [0, 1, 1, 0]);

  return (
    <Section id="arc" className="relative">
      <Container>
        <header className="max-w-2xl">
          <Reveal direction="up">
            <EyebrowLabel index="01.2">TRAJECTORY</EyebrowLabel>
          </Reveal>

          <KineticText
            as="h2"
            onScroll
            text="The story, drawn forwards"
            stagger={0.02}
            className="mt-6 text-[clamp(1.9rem,4.4vw,3.1rem)] font-semibold leading-[1.05] text-ink"
          />

          <Reveal direction="up" delay={0.12}>
            <p className="mt-5 text-base leading-relaxed text-ink-2 sm:text-lg">
              Every credential and every role, in the order they happened. The detail
              lives on the{" "}
              <Link
                href="/experience"
                data-cursor="link"
                className="font-medium text-violet-700 underline decoration-violet-300 underline-offset-4 transition-colors hover:text-violet-900 hover:decoration-violet-500"
              >
                experience page
              </Link>
              . This is the shape of it.
            </p>
          </Reveal>
        </header>

        <div ref={railRef} className="relative mt-14 sm:mt-16">
          {/* Unfilled rail. */}
          <div
            aria-hidden
            className="absolute bottom-2 top-2 w-[2px] rounded-full bg-violet-200/70"
            style={{ left: RAIL_LEFT }}
          />

          {/* Scroll-driven fill. `origin-top` is transform-origin, not a
              transform, so framer's scaleY is free to own the transform. */}
          <motion.div
            aria-hidden
            style={{ left: RAIL_LEFT, scaleY: reduced ? 1 : progress }}
            className="absolute bottom-2 top-2 w-[2px] origin-top rounded-full bg-gradient-to-b from-violet-600 via-neon to-violet-400"
          />

          {/* Travelling head. Lives in its own inset wrapper so 0–100% maps to
              exactly the rail's span rather than the container's. */}
          {!reduced && (
            <div
              aria-hidden
              className="pointer-events-none absolute bottom-2 left-0 top-2 z-10 w-7"
            >
              <motion.div
                style={{ top: headTop, left: MARKER_CENTRE, opacity: headOpacity }}
                className="absolute -ml-[9px] -mt-[9px] h-[18px] w-[18px]"
              >
                <span className="absolute inset-0 rounded-full bg-neon/40 blur-[7px]" />
                <span className="absolute inset-[5px] rounded-full bg-violet-700" />
              </motion.div>
            </div>
          )}

          <ol className="relative">
            {milestones.map((milestone, index) => (
              <MilestoneRow key={milestone.id} milestone={milestone} index={index} />
            ))}
          </ol>

          {/* Terminal cap — gives the rail a deliberate end. */}
          <div className="grid grid-cols-[1.75rem_1fr] gap-x-4 sm:gap-x-6">
            <div className="flex justify-center">
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-canvas">
                <span className="h-[7px] w-[7px] rotate-45 rounded-[1px] bg-violet-600" />
              </span>
            </div>
            <div className="label-mono pt-[3px]">Present day</div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */

function MilestoneRow({ milestone, index }: { milestone: Milestone; index: number }) {
  const isWork = milestone.kind === "work";

  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-x-4 pb-11 last:pb-9 sm:gap-x-6 sm:pb-14">
      <div className="flex justify-center pt-1">
        <MilestoneMarker milestone={milestone} />
      </div>

      <Reveal direction="up" delay={index === 0 ? 0 : 0.05}>
        <motion.article
          whileHover={{ y: -3 }}
          transition={SPRING.soft}
          className={`edge-light glass relative overflow-hidden rounded-[20px] p-5 sm:p-6 ${
            milestone.current ? "ring-1 ring-violet-300/70" : ""
          }`}
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
            <span className="font-mono text-xs font-medium text-violet-600">
              {milestone.year}
            </span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              {milestone.headline}
            </h3>
            {milestone.current && (
              <span className="rounded-full bg-violet-100/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-violet-800 ring-1 ring-violet-200">
                Now
              </span>
            )}
          </div>

          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-4">
            {milestone.context} · {milestone.location}
          </p>

          <p className="mt-3.5 text-[15px] leading-relaxed text-ink-2 sm:text-base">
            {milestone.chapter}
          </p>

          {milestone.roles.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-t border-violet-200/50 pt-4">
              {milestone.roles.map((role) => (
                <li
                  key={role.title}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5"
                >
                  <span className="text-sm font-medium text-ink">{role.title}</span>
                  <span className="font-mono text-[11px] text-ink-4">{role.period}</span>
                </li>
              ))}
            </ul>
          )}

          {isWork && milestone.stack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {/* Capped at five — the full stack belongs on /experience. */}
              {milestone.stack.slice(0, 5).map((tech, techIndex) => (
                <TechChip key={tech} index={techIndex}>
                  {tech}
                </TechChip>
              ))}
            </div>
          )}

          {!isWork && (
            <p className="mt-3.5 font-mono text-[11px] text-ink-4">{milestone.period}</p>
          )}
        </motion.article>
      </Reveal>
    </li>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * The marker sits on an 18px canvas-coloured disc, which is what actually masks
 * the rail passing behind it.
 */
function MilestoneMarker({ milestone }: { milestone: Milestone }) {
  const reduced = usePrefersReducedMotion();
  const isEducation = milestone.kind === "education";

  return (
    <span className="relative flex h-[18px] w-[18px] items-center justify-center rounded-full bg-canvas">
      {milestone.current && !reduced && (
        <motion.span
          aria-hidden
          className="absolute h-[14px] w-[14px] rounded-full bg-neon"
          animate={{ scale: [1, 2.1, 2.1], opacity: [0.5, 0, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      <motion.span
        initial={{ scale: 0.35, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        /* A thin band across the middle of the viewport: markers light up in
           step with the rail fill rather than on first pixel of visibility. */
        viewport={{ once: true, margin: "-42% 0px -42% 0px" }}
        transition={{ duration: 0.5, ease: EASE.outExpo }}
        className={`relative block h-[13px] w-[13px] rounded-full ring-2 ${
          isEducation
            ? "bg-canvas ring-violet-400"
            : "bg-violet-600 ring-violet-200 shadow-[0_0_0_3px_rgba(196,165,246,0.35)]"
        }`}
      />
    </span>
  );
}
