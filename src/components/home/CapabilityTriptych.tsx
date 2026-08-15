"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Container,
  EyebrowLabel,
  GlassCard,
  Section,
  TechChip,
} from "@/components/ui/primitives";
import KineticText from "@/components/fx/KineticText";
import Reveal, { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import TiltCard from "@/components/fx/TiltCard";
import { AttentionMotif, PipelineMotif, UpliftMotif } from "./motifs";
import { ArrowIcon } from "./icons";

/**
 * What the work actually consists of, in three cards.
 *
 * Every figure quoted below is a résumé line: ~2 days → under 3 hours of
 * retraining, 65% less manual tagging, 22% more incremental conversions. The
 * connective prose is framing; the numbers are not negotiable.
 */

type Pillar = {
  id: string;
  index: string;
  title: string;
  copy: string;
  /** The one figure this card is really about. */
  readout: string;
  motif: ReactNode;
  stack: string[];
  href: string;
  cta: string;
};

const PILLARS: Pillar[] = [
  {
    id: "production-ml",
    index: "01",
    title: "Production ML",
    copy: "Spark and Databricks pipelines wired through Airflow and MLflow, so the full lifecycle runs on a schedule instead of on someone's laptop — and deployment works the same way for everyone on the team.",
    readout: "Retraining: ~2 days → under 3 hours",
    motif: <PipelineMotif />,
    stack: ["PySpark", "Databricks", "Airflow", "MLflow"],
    href: "/experience",
    cta: "See the chapters",
  },
  {
    id: "nlp-genai",
    index: "02",
    title: "NLP & Generative AI",
    copy: "spaCy and Hugging Face pipelines that classify and normalize product attributes across millions of receipts, and retrieval systems that cite the exact clause an answer came from.",
    readout: "65% less manual tagging",
    motif: <AttentionMotif />,
    stack: ["spaCy", "Transformers", "RAG", "LangChain"],
    href: "/projects",
    cta: "Read the case studies",
  },
  {
    id: "causal",
    index: "03",
    title: "Causal Inference & Experimentation",
    copy: "A/B tests and uplift models that separate the lift you caused from the lift that would have happened anyway — targeting the persuadable rather than the already-converting.",
    readout: "+22% incremental at equal budget",
    motif: <UpliftMotif />,
    stack: ["A/B Testing", "EconML", "CausalML", "Qini / AUUC"],
    href: "/research",
    cta: "Open the lab",
  },
];

export default function CapabilityTriptych() {
  return (
    <Section id="what-i-do">
      <Container>
        <Reveal>
          <EyebrowLabel index="02">What I do</EyebrowLabel>
          <KineticText
            as="h2"
            onScroll
            magnetic
            radius={200}
            strength={16}
            text="Three ways the work shows up."
            className="mt-5 max-w-3xl font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] tracking-tight text-ink"
          />
        </Reveal>

        <RevealGroup
          stagger={0.1}
          className="mt-12 grid gap-5 lg:grid-cols-3"
        >
          {PILLARS.map((pillar) => (
            <RevealItem key={pillar.id} className="h-full">
              <TiltCard max={5} scale={1.012} className="h-full">
                <Link
                  href={pillar.href}
                  data-cursor="view"
                  data-cursor-label={pillar.cta}
                  className="group block h-full"
                >
                  <GlassCard className="flex h-full flex-col p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] font-medium text-violet-500">
                        {pillar.index}
                      </span>
                      <span className="h-px flex-1 bg-gradient-to-r from-violet-300 to-transparent" />
                    </div>

                    {/* Motif, with the one figure it illustrates as its caption. */}
                    <div className="mt-5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                      {pillar.motif}
                    </div>
                    <span className="label-mono mt-3 block">{pillar.readout}</span>

                    <h3 className="mt-6 font-display text-xl font-semibold leading-snug tracking-tight text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                      {pillar.copy}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {pillar.stack.map((tech, i) => (
                        <TechChip key={tech} index={i}>
                          {tech}
                        </TechChip>
                      ))}
                    </div>

                    <span className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-medium text-violet-700">
                      {pillar.cta}
                      <ArrowIcon className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
                    </span>
                  </GlassCard>
                </Link>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </Section>
  );
}
