"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Project } from "@/content/resume";
import { liveKeywords } from "@/content/resume";
import {
  Container,
  EyebrowLabel,
  GlassCard,
  TechChip,
} from "@/components/ui/primitives";
import StatTile from "@/components/ui/StatTile";
import KineticText from "@/components/fx/KineticText";
import TiltCard from "@/components/fx/TiltCard";
import Reveal from "@/components/fx/Reveal";
import { LiveCopy } from "@/components/fx/LiveWord";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import ProjectDiagram from "./ProjectDiagram";
import ApproachSteps from "./ApproachSteps";
import CaseStudyDisclosure from "./CaseStudyDisclosure";

/**
 * One case study, laid out like a short paper: masthead, problem, method,
 * figure, results, sources.
 *
 * The figure alternates sides between projects. That is not decoration — five
 * identical two-column blocks in a row read as a template, and the reader
 * stops looking. Swapping the axis re-anchors the eye at each section.
 */
export default function ProjectSection({
  project,
  index,
  total,
}: {
  project: Project;
  index: number;
  total: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  /* Parallax on the figure column only. The prose must not drift — moving
     body copy against the scroll is how a page starts to feel seasick. */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const figureY = useTransform(scrollYProgress, [0, 1], [46, -46]);

  const visualLeft = index % 2 === 1;
  const ordinal = String(index + 1).padStart(2, "0");
  const impactCols =
    project.impact.length >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3";

  return (
    <section
      id={project.id}
      ref={sectionRef}
      aria-labelledby={`${project.id}-title`}
      className="relative scroll-mt-[8.5rem] py-14 sm:py-18 lg:scroll-mt-32 lg:py-24"
    >
      <Container>
        {/* ---- Masthead ------------------------------------------------- */}
        <TiltCard max={3.5} scale={1.006}>
          {/* The cursor hint lives on a wrapper: GlassCard's props are fixed
              and this page does not own that component. */}
          <div data-cursor="view" data-cursor-label="Case study">
            <GlassCard strong className="p-7 sm:p-10 lg:p-12">
              {/* Watermarked ordinal — the paper's figure number, essentially. */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-3 -top-10 select-none font-display text-[9rem] font-bold leading-none text-violet-100/80 sm:text-[13rem]"
              >
                {ordinal}
              </span>

              <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <EyebrowLabel
                  index={`${ordinal} / ${String(total).padStart(2, "0")}`}
                >
                  Case study
                </EyebrowLabel>
                <span className="tabular rounded-full bg-violet-100/80 px-3 py-1 font-mono text-[11px] font-medium text-violet-800 ring-1 ring-violet-200">
                  {project.year}
                </span>
              </div>

              <KineticText
                as="h2"
                text={project.title}
                onScroll
                magnetic
                radius={160}
                strength={14}
                stagger={0.018}
                className="relative mt-6 text-[clamp(1.85rem,4.2vw,3.3rem)] font-semibold leading-[1.03] text-ink"
              />
              {/* KineticText owns its own aria-label; this anchors the
                  section's aria-labelledby without duplicating the heading. */}
              <span id={`${project.id}-title`} className="sr-only-abs">
                {project.title}
              </span>

              <Reveal delay={0.1}>
                <p className="relative mt-5 max-w-3xl text-[16.5px] leading-relaxed text-ink-2 sm:text-[17.5px]">
                  {project.subtitle}
                </p>
              </Reveal>

              <div className="relative mt-7 flex flex-wrap gap-2">
                {project.stack.map((tech, i) => (
                  <TechChip key={tech} index={i}>
                    {tech}
                  </TechChip>
                ))}
              </div>
            </GlassCard>
          </div>
        </TiltCard>

        {/* ---- Problem · Method · Figure -------------------------------- */}
        <div className="mt-10 grid gap-8 lg:mt-14 xl:grid-cols-12 xl:gap-8 2xl:gap-10">
          <div
            className={`xl:col-span-5 ${visualLeft ? "xl:order-2" : "xl:order-1"}`}
          >
            <Reveal>
              <div>
                <EyebrowLabel>Problem</EyebrowLabel>
                <p className="mt-4 text-[15.5px] leading-relaxed text-ink-2">
                  <LiveCopy text={project.problem} phrases={liveKeywords} />
                </p>
              </div>
            </Reveal>

            <div className="mt-10">
              <Reveal>
                <EyebrowLabel>Approach</EyebrowLabel>
              </Reveal>
              <ApproachSteps steps={project.approach} />
            </div>
          </div>

          <motion.div
            style={{ y: reduced ? 0 : figureY }}
            className={`xl:col-span-7 ${visualLeft ? "xl:order-1" : "xl:order-2"}`}
          >
            <Reveal direction={visualLeft ? "right" : "left"} blur={false}>
              <GlassCard className="h-full p-4 sm:p-6">
                <ProjectDiagram visual={project.visual} />
              </GlassCard>
            </Reveal>
          </motion.div>
        </div>

        {/* ---- Impact ---------------------------------------------------- */}
        <div className="mt-12 lg:mt-16">
          <Reveal>
            <EyebrowLabel>Impact</EyebrowLabel>
          </Reveal>
          <div className={`mt-5 grid grid-cols-1 gap-4 ${impactCols}`}>
            {project.impact.map((metric, i) => (
              <StatTile key={metric.label} metric={metric} index={i} />
            ))}
          </div>
        </div>

        {/* ---- The receipts ---------------------------------------------- */}
        <CaseStudyDisclosure bullets={project.bullets} topics={project.topics} />
      </Container>

      {/* Section divider — omitted after the last case study. */}
      {index < total - 1 && (
        <Container>
          <div className="mt-14 h-px bg-gradient-to-r from-transparent via-violet-200 to-transparent lg:mt-20" />
        </Container>
      )}
    </section>
  );
}
