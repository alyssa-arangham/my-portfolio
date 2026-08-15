"use client";

import { EyebrowLabel, Container, GradientRule } from "@/components/ui/primitives";
import StatTile from "@/components/ui/StatTile";
import Reveal, { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { careerSummary, trajectory } from "./careerMath";

/**
 * The band that frames the timeline before you read it. Every figure here is
 * computed in `careerMath` from the same `experience` array the cards render,
 * so the headline can never claim more than the record below it.
 */
export default function CareerSummary() {
  return (
    <section aria-labelledby="career-summary" className="relative pb-4 pt-4 sm:pb-8 sm:pt-6">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[24px] border border-violet-200/70 bg-canvas-2/70 p-5 sm:p-8">
            <div
              aria-hidden
              className="lab-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(120%_90%_at_0%_0%,#000,transparent)]"
            />

            <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <div>
                <EyebrowLabel index="02.1">Career at a glance</EyebrowLabel>
                <h2
                  id="career-summary"
                  className="mt-4 font-display text-[clamp(1.5rem,2.8vw,2rem)] font-semibold tracking-tight text-ink"
                >
                  The shape of four chapters
                </h2>
              </div>
              <p className="max-w-xs text-[13px] leading-relaxed text-ink-3">
                Counted, not estimated — every figure is derived from the postings
                listed below.
              </p>
            </div>

            <div className="relative mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {careerSummary.map((metric, i) => (
                <StatTile key={metric.label} metric={metric} index={i} size="compact" />
              ))}
            </div>

            <GradientRule className="relative mt-8" />

            <div className="relative mt-6">
              <h3 className="label-mono">Trajectory</h3>
              <RevealGroup
                stagger={0.06}
                className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-2"
              >
                {trajectory.map((step, i) => (
                  <RevealItem key={step.key} className="flex items-center gap-2">
                    <span className="inline-flex items-baseline gap-1.5 rounded-full bg-white/75 px-3 py-1.5 font-mono text-[11px] text-ink-2 ring-1 ring-violet-200">
                      {step.title}
                      <span className="text-ink-4">· {step.company}</span>
                    </span>
                    {i < trajectory.length - 1 && (
                      <span aria-hidden className="text-violet-400">
                        →
                      </span>
                    )}
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
