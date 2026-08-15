"use client";

import Link from "next/link";
import { projects } from "@/content/resume";
import { Container, Section } from "@/components/ui/primitives";
import Reveal from "@/components/fx/Reveal";
import { LabPanel, formatMetric } from "@/components/research/LabChrome";

/**
 * The lab notebook: five experiments, one row each.
 *
 * A real <table> with a caption, because that is what this is — column
 * headers, a row header per experiment, and figures in tabular mono. Dressing
 * a results table up as a card grid would lose the comparison, which is the
 * only reason to put five things in a row in the first place.
 *
 * The status column is *not* an invented state machine. Each value is a
 * one-word restatement of a sentence in that project's own write-up, and the
 * footnote below the table says exactly that.
 */

type StatusTone = "standard" | "negative" | "open";

const STATUS: Record<string, { label: string; tone: StatusTone }> = {
  /* "cutting unsupported citations by 41% against a naive vector-search baseline" */
  "regulatory-rag": { label: "Baseline beaten", tone: "standard" },
  /* "reproducing published compute-optimal scaling behaviour" */
  "transformer-first-principles": { label: "Scaling reproduced", tone: "standard" },
  /* "including negative results where reconstruction fidelity improved while
     interpretability degraded" */
  "sparse-autoencoder": { label: "Negative result logged", tone: "negative" },
  /* "exposing a 9-point coverage gap across applicant segments" */
  "conformal-risk": { label: "Coverage audited", tone: "standard" },
  /* "published the notebooks and write-up as an open-source repository" */
  "uplift-modeling": { label: "Open sourced", tone: "open" },
};

/* Dots, not text, wear the categorical colour — the label stays in ink so it
   never depends on hue to be read. */
const TONE_DOT: Record<StatusTone, string> = {
  standard: "var(--color-series-1)",
  negative: "var(--color-series-2)",
  open: "var(--color-series-3)",
};

export default function ExperimentLog() {
  return (
    <Section id="log" className="relative">
      <Container size="wide">
        <LabPanel
          index="04"
          label="Experiment log"
          title="The notebook, five entries deep"
          aside={`${String(projects.length).padStart(2, "0")} ENTRIES`}
          standfirst={
            <>
              Most recent first. One headline figure per entry — the one the
              experiment was actually run to produce.
            </>
          }
        >
          <Reveal>
            <div className="edge-light glass overflow-hidden rounded-[20px]">
              {/* Horizontal scroll is keyboard-reachable, not just draggable. */}
              <div
                role="region"
                aria-label="Experiment log, scrollable"
                tabIndex={0}
                className="overflow-x-auto"
              >
                <table className="w-full min-w-[46rem] border-collapse text-left">
                  {/* The caption box inherits the table's min-width, so the
                      text itself is clamped to the viewport instead — it must
                      stay readable without sideways scrolling. */}
                  <caption className="px-5 pb-1 pt-5 text-left text-sm text-ink-3 sm:px-7">
                    <span className="block max-w-[min(38rem,calc(100vw-4rem))]">
                      Lab notebook — five logged experiments, newest first. Each
                      title links to its full write-up.
                    </span>
                  </caption>

                  <thead>
                    <tr className="border-b border-violet-200">
                      <th scope="col" className="label-mono px-5 py-3 sm:px-7">
                        #
                      </th>
                      <th scope="col" className="label-mono px-3 py-3">
                        Experiment
                      </th>
                      <th scope="col" className="label-mono px-3 py-3">
                        Year
                      </th>
                      <th scope="col" className="label-mono px-3 py-3">
                        Status
                      </th>
                      <th
                        scope="col"
                        className="label-mono px-5 py-3 text-right sm:px-7"
                      >
                        Headline result
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {projects.map((project, i) => {
                      const status = STATUS[project.id];
                      const headline = project.impact[0];
                      return (
                        <tr
                          key={project.id}
                          className="border-b border-violet-100 transition-colors duration-300 last:border-b-0 hover:bg-violet-50/70"
                        >
                          <td className="tabular px-5 py-5 align-top font-mono text-[11px] text-violet-500 sm:px-7">
                            EXP-{String(projects.length - i).padStart(2, "0")}
                          </td>

                          <th
                            scope="row"
                            className="px-3 py-5 align-top font-normal"
                          >
                            <Link
                              href={`/projects#${project.id}`}
                              data-cursor="view"
                              data-cursor-label={`Read ${project.title}`}
                              className="group/row block max-w-md"
                            >
                              <span className="font-display text-[15px] font-semibold leading-snug text-ink transition-colors group-hover/row:text-violet-700 sm:text-base">
                                {project.title}
                              </span>
                              <span className="mt-1 block text-xs leading-snug text-ink-3">
                                {project.subtitle}
                              </span>
                            </Link>
                          </th>

                          <td className="tabular px-3 py-5 align-top font-mono text-[13px] text-ink-2">
                            {project.year}
                          </td>

                          <td className="px-3 py-5 align-top">
                            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-2.5 py-1 ring-1 ring-violet-200">
                              <span
                                aria-hidden
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{
                                  background: TONE_DOT[status?.tone ?? "standard"],
                                }}
                              />
                              <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2">
                                {status?.label ?? "Logged"}
                              </span>
                            </span>
                          </td>

                          <td className="px-5 py-5 text-right align-top sm:px-7">
                            <span className="tabular block font-display text-xl font-semibold leading-none text-ink sm:text-2xl">
                              {formatMetric(headline)}
                            </span>
                            <span className="mt-1.5 block text-xs leading-snug text-ink-2">
                              {headline.label}
                            </span>
                            {headline.detail && (
                              <span className="mt-0.5 block text-[11px] leading-snug text-ink-4">
                                {headline.detail}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          <p className="mt-4 max-w-2xl text-xs leading-relaxed text-ink-3">
            Status is a notebook state, not a grade: each value restates a
            sentence from that experiment&rsquo;s own write-up. One entry reads
            &ldquo;negative result logged&rdquo;, and stays in the notebook for
            exactly that reason.
          </p>
        </LabPanel>
      </Container>
    </Section>
  );
}
