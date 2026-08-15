"use client";

import { projects, researchThreads } from "@/content/resume";
import {
  Container,
  EyebrowLabel,
  GlassCard,
  Section,
} from "@/components/ui/primitives";
import KineticText from "@/components/fx/KineticText";
import NeuralField from "@/components/fx/NeuralField";
import Reveal from "@/components/fx/Reveal";
import { GhostCta, PrimaryCta } from "./Cta";

/**
 * The hand-off. Two doors: the evidence, or a conversation.
 * The ambient field returns here so the page closes on the same texture it
 * opened with — it pauses itself when scrolled out of view.
 */
export default function ClosingBand() {
  return (
    <Section id="next">
      <Container>
        <Reveal>
          <GlassCard
            strong
            glow
            className="px-6 py-14 text-center sm:px-12 sm:py-20"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-70"
            >
              <NeuralField density={0.55} interactive={false} />
            </div>

            <div className="flex justify-center">
              <EyebrowLabel index="03">Next</EyebrowLabel>
            </div>

            <KineticText
              as="h2"
              onScroll
              magnetic
              radius={220}
              strength={18}
              text="Read the work. Then let's talk."
              className="mx-auto mt-6 max-w-3xl font-display text-[clamp(2rem,5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink"
            />

            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-ink-2">
              Every build is written up in full: the problem, the approach, and
              the numbers that came out the other side. {projects.length} of
              them, alongside {researchThreads.length} open research threads.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <PrimaryCta href="/contact">Let&rsquo;s talk</PrimaryCta>
              <GhostCta href="/projects">Read the projects</GhostCta>
            </div>
          </GlassCard>
        </Reveal>
      </Container>
    </Section>
  );
}
