"use client";

import { useMemo } from "react";
import { projects } from "@/content/resume";
import PageHeader from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/primitives";
import NeuralField from "@/components/fx/NeuralField";
import Reveal from "@/components/fx/Reveal";
import LiveWord from "@/components/fx/LiveWord";
import ProjectSection from "./ProjectSection";
import ProjectRail from "./ProjectRail";
import ProjectsCTA from "./ProjectsCTA";

/**
 * The projects page: five case studies, each with its own bespoke figure.
 *
 * The order is the résumé's order — newest first — and every id here is a real
 * anchor, because the command palette deep-links straight to `/projects#<id>`.
 */
export default function ProjectsClient() {
  const railItems = useMemo(
    () => projects.map((p) => ({ id: p.id, title: p.title, year: p.year })),
    []
  );

  const span = `${projects[projects.length - 1].year}—${projects[0].year}`;

  return (
    <div className="relative">
      {/* Ambient field, confined to the masthead so it never competes with a
          figure. Self-disables under reduced motion. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[62vh] opacity-70"
      >
        <NeuralField density={0.65} />
      </div>

      <PageHeader
        index="04"
        eyebrow="Selected work"
        title="Five builds, written up in full."
        standfirst={
          <>
            Five deep builds across{" "}
            <LiveWord gloss="Grounded, evaluable LLM systems — not demos.">
              Generative AI
            </LiveWord>
            , mechanistic interpretability, uncertainty quantification and causal
            inference. Each one gets the problem, the method, a figure built for
            that specific technique, and the numbers — with the verbatim résumé
            lines behind every claim one click away.
          </>
        }
      >
        <Contents span={span} />
      </PageHeader>

      <ProjectRail items={railItems} />

      {/* The lab bench the case studies sit on. */}
      <div className="relative">
        <div
          aria-hidden
          className="lab-grid pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,#000_8%,#000_92%,transparent)]"
        />
        {projects.map((project, i) => (
          <ProjectSection
            key={project.id}
            project={project}
            index={i}
            total={projects.length}
          />
        ))}
      </div>

      <ProjectsCTA />
    </div>
  );
}

/** A paper's table of contents — and the fastest route to any one case study. */
function Contents({ span }: { span: string }) {
  return (
    <Reveal delay={0.45} className="mt-12 max-w-3xl">
      <div className="flex items-baseline justify-between gap-4">
        <span className="label-mono">Contents</span>
        <span className="tabular font-mono text-[11px] text-ink-4">
          {projects.length} case studies · {span}
        </span>
      </div>

      <ol className="mt-3">
        {projects.map((project, i) => (
          <li key={project.id}>
            <a
              href={`#${project.id}`}
              data-cursor="link"
              className="group flex items-baseline gap-4 border-b border-violet-200/60 py-3 transition-colors hover:border-violet-400"
            >
              <span className="tabular font-mono text-[11px] text-violet-500">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 text-[15px] leading-snug text-ink-2 transition-colors group-hover:text-violet-700">
                {project.title}
              </span>
              <span className="tabular shrink-0 font-mono text-[11px] text-ink-4">
                {project.year}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
