"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Counter from "@/components/fx/Counter";
import KineticText from "@/components/fx/KineticText";
import Reveal from "@/components/fx/Reveal";
import StatTile from "@/components/ui/StatTile";
import { Container, EyebrowLabel, Section } from "@/components/ui/primitives";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE, SPRING } from "@/lib/motion";
import { headlineNumbers, supportingNumbers } from "./aboutContent";

/**
 * THE NUMBERS BEHIND THE STORY
 *
 * Two registers, deliberately different in weight. The four résumé headline
 * figures get full stat tiles; the four supporting figures get a compact ledger
 * inside a bounded panel, because they are context rather than headline.
 *
 * The ledger's interaction is a console readout: selecting a figure prints its
 * provenance to a single mono strip at the foot of the panel. That keeps the
 * cells uncluttered and — more to the point — puts *where each number came
 * from* one gesture away, which is the whole argument of the section.
 *
 * Accessibility: the strip is decorative (`aria-hidden`). Every cell carries
 * its own provenance as visually-hidden text, so a screen reader gets the full
 * fact without depending on the selection state at all.
 */
export default function StoryNumbers() {
  return (
    <Section id="numbers">
      <Container>
        <header className="max-w-2xl">
          <Reveal direction="up">
            <EyebrowLabel index="01.3">By the numbers</EyebrowLabel>
          </Reveal>

          <KineticText
            as="h2"
            onScroll
            text="The numbers behind the story"
            stagger={0.02}
            className="mt-6 text-[clamp(1.9rem,4.4vw,3.1rem)] font-semibold leading-[1.05] text-ink"
          />

          <Reveal direction="up" delay={0.12}>
            <p className="mt-5 text-base leading-relaxed text-ink-2 sm:text-lg">
              A story is only as good as what it can prove. These eight figures
              are the ones the rest of this page rests on — each traceable to a
              line on the resume or to something you can open on this site.
            </p>
          </Reveal>
        </header>

        {/* ------------------------------------------------ headline figures */}
        <div className="mt-12 grid grid-cols-1 gap-3 sm:mt-14 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {headlineNumbers.map((metric, index) => (
            <StatTile key={metric.label} metric={metric} index={index} />
          ))}
        </div>

        <SupportingLedger />
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */

function SupportingLedger() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const selected = supportingNumbers[active];

  return (
    /* Sits at the tile grid's own gap, so the eight figures read as one block
       in two registers rather than two separate sections. */
    <Reveal direction="up" delay={0.1} className="mt-3 sm:mt-4">
      <div className="relative overflow-hidden rounded-[24px] border border-violet-200/70 bg-canvas-2/70 p-5 sm:p-8">
        <div
          aria-hidden
          className="lab-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(120%_90%_at_100%_0%,#000,transparent)]"
        />

        <div className="relative flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h3 className="label-mono">Four more, with their provenance</h3>
          <p className="font-mono text-[11px] text-ink-4">
            Select a figure to trace it
          </p>
        </div>

        <ul className="relative mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
          {supportingNumbers.map((metric, index) => {
            const isActive = index === active;

            return (
              <li key={metric.label}>
                <motion.button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onPointerEnter={() => setActive(index)}
                  whileHover={reduced ? undefined : { y: -3 }}
                  transition={SPRING.soft}
                  data-cursor="link"
                  className={`group relative flex w-full flex-col items-start overflow-hidden rounded-2xl px-4 py-4 text-left transition-colors duration-300 sm:px-5 ${
                    isActive
                      ? "bg-white/85 ring-1 ring-violet-300"
                      : "bg-white/45 ring-1 ring-violet-200/60 hover:bg-white/70"
                  }`}
                >
                  <span className="font-mono text-[10px] tracking-[0.16em] text-violet-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold leading-none tracking-tight text-ink">
                    <Counter
                      value={metric.value}
                      prefix={metric.prefix}
                      suffix={metric.suffix}
                      decimals={metric.decimals ?? 0}
                    />
                  </span>

                  <span className="mt-2.5 text-[13px] font-medium leading-snug text-ink-2">
                    {metric.label}
                  </span>

                  {/* The provenance the readout strip shows visually — kept in
                      the control itself so assistive tech never needs it. */}
                  {metric.detail && (
                    <span className="sr-only-abs">{metric.detail}</span>
                  )}

                  {/* Selection rule: grows along the baseline of the cell. */}
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ width: isActive ? "100%" : "18%" }}
                    transition={{ duration: 0.55, ease: EASE.outExpo }}
                    className={`absolute bottom-0 left-0 h-[3px] rounded-r-full ${
                      isActive ? "bg-violet-600" : "bg-violet-200"
                    }`}
                  />
                </motion.button>
              </li>
            );
          })}
        </ul>

        {/* ----------------------------------------------- console readout */}
        <div
          aria-hidden
          className="relative mt-6 flex min-h-[3.25rem] items-center gap-3 rounded-xl bg-white/60 px-4 py-3 ring-1 ring-violet-200/70"
        >
          <span className="font-mono text-xs text-violet-500">&gt;</span>

          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={selected.label}
              initial={{ opacity: 0, y: reduced ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -6 }}
              transition={{ duration: 0.24, ease: EASE.outExpo }}
              className="font-mono text-[11.5px] leading-relaxed text-ink-2 sm:text-xs"
            >
              <span className="text-ink">{selected.label}</span>
              {selected.detail && (
                <>
                  <span className="mx-2 text-violet-400">·</span>
                  <span className="text-ink-3">{selected.detail}</span>
                </>
              )}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </Reveal>
  );
}
