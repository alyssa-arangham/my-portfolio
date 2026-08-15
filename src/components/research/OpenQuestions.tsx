"use client";

import Link from "next/link";
import { researchThreads } from "@/content/resume";
import { Container, Section } from "@/components/ui/primitives";
import { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import Magnetic from "@/components/fx/Magnetic";
import { LabPanel } from "@/components/research/LabChrome";

/**
 * The closing board: every thread's question, gathered.
 *
 * A deliberate reprise, not a repeat. Upstream each question is the headline of
 * its own row; here they are pinned side by side at index-card size so the set
 * reads as one standing list — which is what an open-problems list actually is.
 */

export default function OpenQuestions() {
  return (
    <Section id="open-questions" className="relative">
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(75%_65%_at_50%_40%,#000,transparent)]"
      />
      <div
        aria-hidden
        className="aurora pointer-events-none absolute inset-0 -z-10 opacity-70"
      />

      <Container size="wide">
        <LabPanel
          index="05"
          label="Open questions"
          title="Still open, still on the bench"
          aside={`${String(researchThreads.length).padStart(2, "0")} OPEN`}
          standfirst={
            <>
              None of these are settled. Each one has a build behind it and a
              next step in front of it.
            </>
          }
        >
          <RevealGroup
            stagger={0.08}
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {researchThreads.map((thread, i) => (
              <RevealItem key={thread.id}>
                <article className="edge-light glass group relative flex h-full flex-col overflow-hidden rounded-[20px] p-5 transition-shadow duration-500 hover:shadow-lift sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="tabular font-mono text-[11px] font-medium text-violet-500">
                      Q-{String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="label-mono text-[10px] text-ink-4">
                      {thread.title}
                    </span>
                  </div>

                  <p className="mt-4 font-display text-[15px] font-medium leading-[1.45] text-ink sm:text-base">
                    {thread.question}
                  </p>

                  <div aria-hidden className="mt-auto pt-6">
                    <span className="block h-px w-10 bg-violet-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-20 group-hover:bg-violet-500" />
                  </div>

                  {/* Corner bloom on hover, matching the site's card language. */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -bottom-12 -right-8 h-32 w-32 rounded-full bg-neon/0 blur-2xl transition-colors duration-500 group-hover:bg-neon/20"
                  />
                </article>
              </RevealItem>
            ))}

            {/* The sixth cell closes the page rather than leaving a hole. */}
            <RevealItem>
              <div className="edge-light relative flex h-full flex-col justify-between overflow-hidden rounded-[20px] bg-gradient-to-br from-violet-100 to-canvas-2 p-5 sm:p-6">
                <p className="font-display text-[15px] font-medium leading-[1.45] text-ink sm:text-base">
                  If one of these is your problem too, it is a good place to
                  start a conversation.
                </p>

                <Magnetic className="mt-6" strength={0.25}>
                  <Link
                    href="/contact"
                    data-cursor="link"
                    className="group/cta inline-flex items-center gap-2 rounded-full bg-violet-700 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-violet-600"
                  >
                    Get in touch
                    <span
                      aria-hidden
                      className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:translate-x-1"
                    >
                      &rarr;
                    </span>
                  </Link>
                </Magnetic>
              </div>
            </RevealItem>
          </RevealGroup>
        </LabPanel>
      </Container>
    </Section>
  );
}
