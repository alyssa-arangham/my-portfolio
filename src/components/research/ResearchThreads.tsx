"use client";

import Link from "next/link";
import { projects, researchThreads } from "@/content/resume";
import { Chip, Container, Section } from "@/components/ui/primitives";
import { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { LabPanel } from "@/components/research/LabChrome";

/**
 * The five research threads.
 *
 * The open question is the hook, so it gets the display type and the largest
 * share of the row; the title and methods sit in a narrower left rail like the
 * margin annotations of a lab book. Evidence is never a claim — it resolves a
 * thread's `evidence` ids against the real project list and links out, so a
 * reader can check the receipt in one click.
 */

const PROJECTS_BY_ID = new Map(projects.map((p) => [p.id, p]));

export default function ResearchThreads() {
  return (
    <Section id="threads" className="relative">
      <Container size="wide">
        <LabPanel
          index="01"
          label="Research threads"
          title="Five questions the work keeps returning to"
          aside={`${String(researchThreads.length).padStart(2, "0")} THREADS`}
          standfirst={
            <>
              Each thread is anchored to something that was actually built. The
              question came first; the project is the answer it has so far.
            </>
          }
        >
          <RevealGroup stagger={0.1} className="flex flex-col">
            {researchThreads.map((thread, i) => (
              <RevealItem key={thread.id}>
                <ThreadRow
                  index={i}
                  title={thread.title}
                  question={thread.question}
                  methods={thread.methods}
                  evidence={thread.evidence}
                />
              </RevealItem>
            ))}
          </RevealGroup>
        </LabPanel>
      </Container>
    </Section>
  );
}

function ThreadRow({
  index,
  title,
  question,
  methods,
  evidence,
}: {
  index: number;
  title: string;
  question: string;
  methods: string[];
  evidence: string[];
}) {
  const id = `TH-${String(index + 1).padStart(2, "0")}`;

  const isFirst = index === 0;

  return (
    /* Hover states are pure CSS here: five stacked rows animating transforms
       under Framer would fight the group's stagger variants for no gain.
       `first:` can't be used — each row is wrapped by a RevealItem, so every
       article is its own parent's first child. */
    <article
      className={`group relative -mx-4 rounded-2xl px-4 pb-8 transition-colors duration-500 hover:bg-violet-50/60 sm:-mx-6 sm:px-6 sm:pb-10 ${
        isFirst ? "pt-0" : "pt-8 sm:pt-10"
      }`}
    >
      {/* Hairline separator between rows — not above the first. */}
      {!isFirst && (
        <span
          aria-hidden
          className="absolute inset-x-4 top-0 h-px bg-violet-200/70 sm:inset-x-6"
        />
      )}

      <div className="grid gap-7 lg:grid-cols-12 lg:gap-10">
        {/* --- Left rail: identity + methods ------------------------------ */}
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="tabular font-mono text-[11px] font-medium text-violet-500">
              {id}
            </span>
            <span
              aria-hidden
              className="h-px w-6 bg-violet-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-12 group-hover:bg-violet-500"
            />
          </div>

          <h3 className="mt-4 text-xl font-semibold leading-tight text-ink sm:text-2xl">
            {title}
          </h3>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${title} methods`}>
            {methods.map((method) => (
              <li key={method}>
                <Chip tone="outline">{method}</Chip>
              </li>
            ))}
          </ul>
        </div>

        {/* --- Right: the question, then the receipt ---------------------- */}
        <div className="lg:col-span-8">
          <p className="font-display text-[clamp(1.2rem,2.3vw,1.9rem)] font-medium leading-[1.28] tracking-[-0.02em] text-ink">
            {question}
          </p>

          <div className="mt-7 flex flex-col gap-3">
            {evidence.map((projectId) => {
              const project = PROJECTS_BY_ID.get(projectId);
              if (!project) return null;
              return (
                <Link
                  key={projectId}
                  href={`/projects#${project.id}`}
                  data-cursor="view"
                  data-cursor-label={`Read ${project.title}`}
                  className="group/ev inline-flex flex-wrap items-baseline gap-x-3 gap-y-1"
                >
                  <span className="label-mono text-[10px]">Evidenced by</span>
                  <span
                    aria-hidden
                    className="font-mono text-xs text-violet-500 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/ev:translate-x-1"
                  >
                    &rarr;
                  </span>
                  <span className="font-display text-base font-medium text-violet-800 decoration-violet-300 underline-offset-4 transition-colors group-hover/ev:text-violet-600 group-hover/ev:underline sm:text-lg">
                    {project.title}
                  </span>
                  <span className="tabular font-mono text-[11px] text-ink-4">
                    {project.year}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Light-catching left edge that appears on hover — the row "selecting". */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-8 left-0 top-8 w-px bg-gradient-to-b from-violet-400 via-violet-300 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 sm:bottom-10 sm:top-10"
      />
    </article>
  );
}
