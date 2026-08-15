"use client";

import { motion } from "framer-motion";
import KineticText from "@/components/fx/KineticText";
import Reveal from "@/components/fx/Reveal";
import { Container, EyebrowLabel, Section } from "@/components/ui/primitives";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE, SPRING, VIEWPORT } from "@/lib/motion";
import FloatingSkills from "./FloatingSkills";
import { principles, type Principle } from "./aboutContent";

/**
 * HOW I WORK
 *
 * A principle without a receipt is a slogan, so every card here is built as a
 * two-part unit: the framing on top, and underneath it the verbatim resume line
 * that earned the right to say it, set in mono and attributed. Nothing on this
 * page asserts a way of working that the record below it does not evidence.
 *
 * The cards are equal-height by design — the eye should read four peers, not a
 * ranked list.
 */
export default function HowIWork() {
  return (
    <Section id="principles" className="relative">
      {/* Lab-bench texture, masked to the centre so the band never boxes in. */}
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(70%_55%_at_50%_50%,#000,transparent)]"
      />
      {/* Ambient chips continue here. The offset picks up where the intro's
          field left off, so no technology appears twice on the page. */}
      <FloatingSkills offset={8} count={3} />

      <Container>
        <header className="max-w-2xl">
          <Reveal direction="up">
            <EyebrowLabel index="01.4">Working method</EyebrowLabel>
          </Reveal>

          <KineticText
            as="h2"
            onScroll
            text="Four rules, each with a receipt"
            stagger={0.02}
            className="mt-6 text-[clamp(1.9rem,4.4vw,3.1rem)] font-semibold leading-[1.05] text-ink"
          />

          <Reveal direction="up" delay={0.12}>
            <p className="mt-5 text-base leading-relaxed text-ink-2 sm:text-lg">
              These are not aspirations. Each one is followed by the line from
              the record that had to be true for it to be worth saying.
            </p>
          </Reveal>
        </header>

        <ol className="mt-12 grid gap-4 sm:mt-14 sm:gap-5 lg:grid-cols-2">
          {principles.map((principle, index) => (
            <PrincipleCard
              key={principle.id}
              principle={principle}
              index={index}
            />
          ))}
        </ol>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */

function PrincipleCard({
  principle,
  index,
}: {
  principle: Principle;
  index: number;
}) {
  const reduced = usePrefersReducedMotion();

  return (
    <motion.li
      initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={VIEWPORT}
      /* Delay by column, not by absolute index: the two cards in a row settle
         left-then-right, and each row starts fresh rather than compounding. */
      transition={{ duration: 0.7, delay: (index % 2) * 0.08, ease: EASE.outExpo }}
      className="h-full"
    >
      <motion.article
        whileHover={reduced ? undefined : { y: -4 }}
        transition={SPRING.soft}
        className="edge-light glass group relative flex h-full flex-col overflow-hidden rounded-[24px] p-6 transition-shadow duration-500 hover:shadow-lift sm:p-8"
      >
        {/* Oversized index, sunk into the corner as a watermark. */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-2 -top-5 select-none font-display text-[5.5rem] font-bold leading-none text-violet-100/80 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 sm:text-[7rem]"
        >
          {principle.index}
        </span>

        <div className="relative flex items-center gap-3">
          <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-violet-600">
            {principle.index}
          </span>
          <span className="h-px w-8 bg-gradient-to-r from-violet-400 to-transparent" />
        </div>

        <h3 className="relative mt-5 max-w-[22ch] font-display text-[clamp(1.25rem,2.2vw,1.6rem)] font-semibold leading-[1.15] tracking-tight text-ink">
          {principle.title}
        </h3>

        <p className="relative mt-3.5 text-[15px] leading-[1.7] text-ink-2">
          {principle.framing}
        </p>

        {/* The receipt. `mt-auto` pins it to the foot so cards stay peers even
            when the framing above them runs to different lengths. */}
        <figure className="relative mt-auto pt-7">
          <figcaption className="label-mono">From the record</figcaption>

          <blockquote className="mt-2.5 border-l-2 border-violet-300 pl-4 font-mono text-[11.5px] leading-[1.8] text-ink-3">
            {principle.evidence}
          </blockquote>

          <p className="mt-2.5 pl-4 font-mono text-[11px] text-violet-700">
            {principle.source}
          </p>
        </figure>

        {/* Baseline accent — a quiet hover acknowledgement. */}
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-[3px] w-12 rounded-r-full bg-violet-500 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-28"
        />
      </motion.article>
    </motion.li>
  );
}
