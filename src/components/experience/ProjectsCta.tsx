"use client";

import Link from "next/link";
import { Container, EyebrowLabel, GlassCard } from "@/components/ui/primitives";
import KineticText from "@/components/fx/KineticText";
import Magnetic from "@/components/fx/Magnetic";
import NeuralField from "@/components/fx/NeuralField";
import Reveal from "@/components/fx/Reveal";

/** Hands the reader to the case studies, which are where the detail lives. */
export default function ProjectsCta() {
  return (
    <section aria-labelledby="next-projects" className="relative pb-8 pt-4 sm:pb-14">
      <Container>
        <Reveal>
          <GlassCard strong className="p-6 sm:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(75%_100%_at_100%_50%,#000,transparent)]"
            >
              <NeuralField density={0.5} interactive={false} />
            </div>

            <EyebrowLabel index="02.3">Next</EyebrowLabel>

            <KineticText
              as="h2"
              onScroll
              text="The work behind the numbers."
              className="mt-5 max-w-xl font-display text-[clamp(1.7rem,3.6vw,2.6rem)] font-semibold leading-[1.1] text-ink"
            />
            {/* KineticText owns the accessible name; this id anchors the section. */}
            <span id="next-projects" className="sr-only-abs">
              The work behind the numbers
            </span>

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-2">
              The timeline is the record. The case studies are the method — five
              deep builds, written up from problem framing through the evaluation
              that proved it.
            </p>

            <Magnetic strength={0.3} className="mt-7">
              <Link
                href="/projects"
                data-cursor="link"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-700 to-violet-500 px-5 py-2.5 text-sm font-medium text-white shadow-[0_10px_30px_-10px_rgba(109,40,217,0.8)] transition-shadow hover:shadow-[0_14px_40px_-10px_rgba(168,85,247,0.9)]"
              >
                See the projects
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M5 12h14m0 0-6-6m6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </Magnetic>
          </GlassCard>
        </Reveal>
      </Container>
    </section>
  );
}
