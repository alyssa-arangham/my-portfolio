"use client";

import { motion } from "framer-motion";
import { ongoingPractice } from "@/content/resume";
import { Container, GlassCard, Section } from "@/components/ui/primitives";
import Reveal from "@/components/fx/Reveal";
import { EASE, VIEWPORT } from "@/lib/motion";
import { LabPanel } from "@/components/research/LabChrome";
import ReproductionCycle from "@/components/research/ReproductionCycle";

/**
 * The paper-implementation mindset.
 *
 * The quarterly habit is the headline — it gets the diagram and the whole left
 * half — because it is the thing that keeps the rest of the page honest. The
 * other three practices sit beside it as a standings column: same source, less
 * weight.
 */

const PAPER = ongoingPractice.find((p) => p.id === "papers");
const OTHERS = ongoingPractice.filter((p) => p.id !== "papers");

export default function PracticeBench() {
  return (
    <Section id="practice" className="relative">
      {/* Lab-bench texture, faded out at the edges so it never boxes in. */}
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(70%_60%_at_50%_50%,#000,transparent)]"
      />

      <Container size="wide">
        <LabPanel
          index="02"
          label="Standing practice"
          title="One paper a quarter, reproduced end to end"
          aside={`${ongoingPractice.length} TRACKS`}
          standfirst={
            <>
              Reading a paper is not the same as owning it. The habit is a loop
              with a deliverable at the end — and the write-up has to include the
              parts that did not reproduce.
            </>
          }
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* --- Headline: the quarterly cycle --------------------------- */}
            <Reveal className="lg:col-span-7">
              <GlassCard strong className="h-full p-6 sm:p-9">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="label-mono">
                    {PAPER?.label ?? "Paper implementation"}
                  </span>
                  <span className="tabular font-mono text-[11px] text-ink-4">
                    CYCLE / 4 STAGES
                  </span>
                </div>

                <p className="mt-4 max-w-md text-[clamp(1.25rem,2.2vw,1.7rem)] font-display font-semibold leading-tight tracking-[-0.03em] text-ink">
                  {PAPER?.value ?? "One per quarter"}
                </p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-2">
                  {PAPER?.detail ??
                    "An ML paper reproduced end-to-end, every quarter"}
                </p>

                <div className="mx-auto mt-6 max-w-md">
                  <ReproductionCycle />
                </div>
              </GlassCard>
            </Reveal>

            {/* --- Supporting tracks --------------------------------------- */}
            <div className="lg:col-span-5">
              <motion.ul
                initial="hidden"
                whileInView="show"
                viewport={VIEWPORT}
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
                }}
                className="flex h-full flex-col gap-4"
              >
                {OTHERS.map((practice, i) => (
                  <motion.li
                    key={practice.id}
                    variants={{
                      hidden: { opacity: 0, x: 24, filter: "blur(6px)" },
                      show: {
                        opacity: 1,
                        x: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.65, ease: EASE.outExpo },
                      },
                    }}
                    className="flex-1"
                  >
                    <div className="edge-light glass group relative flex h-full flex-col justify-center overflow-hidden rounded-[20px] p-5 transition-shadow duration-500 hover:shadow-lift sm:p-6">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="label-mono">{practice.label}</span>
                        <span className="tabular font-mono text-[10px] text-ink-4">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="mt-2.5 font-display text-lg font-semibold leading-tight text-ink sm:text-xl">
                        {practice.value}
                      </p>
                      <p className="mt-1.5 text-sm leading-snug text-ink-3">
                        {practice.detail}
                      </p>

                      {/* Accent bar grows on hover — a quiet "selected" state. */}
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-0 h-[3px] w-10 rounded-r-full bg-violet-500 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-24"
                      />
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          </div>
        </LabPanel>
      </Container>
    </Section>
  );
}
