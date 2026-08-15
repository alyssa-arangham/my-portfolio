"use client";

import { useCallback, useState } from "react";
import KineticText from "@/components/fx/KineticText";
import { LiveCopy } from "@/components/fx/LiveWord";
import PageHeader from "@/components/ui/PageHeader";
import StatTile from "@/components/ui/StatTile";
import {
  Container,
  EyebrowLabel,
  GlassCard,
  GradientRule,
  Section,
} from "@/components/ui/primitives";
import { liveKeywords, totalSkillCount, type Metric } from "@/content/resume";
import CategoryFilterRow from "./CategoryFilterRow";
import CategoryPanels from "./CategoryPanels";
import MobileClusters from "./MobileClusters";
import SkillConstellation from "./SkillConstellation";
import SkillReadout from "./SkillReadout";
import ToolingStrip from "./ToolingStrip";
import { bridgeCount, clusters, edgeCount, nodeById } from "./skillGraph";

/**
 * SKILLS — the technology ecosystem.
 *
 * All four surfaces on this page (filter row, constellation, phone accordion,
 * domain cards) read and write **one** piece of state, held here. Hovering a
 * card lights its cluster in the graph; hovering a node lights its chip; the
 * read-out follows either. Keeping the state at this level is what makes the
 * page feel like a single instrument rather than four widgets.
 *
 * Hover is transient, selection is sticky, and the two are tracked separately
 * so a preview never destroys a deliberate choice.
 */

/* Derived from the graph, which is itself derived from the résumé — these are
   counts of recorded facts, not new claims. */
const HEADER_STATS: Metric[] = [
  {
    value: totalSkillCount,
    label: "Technologies in the toolkit",
    detail: "Eight domains plus the visualization bench",
  },
  {
    value: clusters.length,
    label: "Core domains",
    detail: "Programming through cloud and databases",
  },
  {
    value: edgeCount,
    label: "Recorded relationships",
    detail: `${bridgeCount} of them cross a domain boundary`,
  },
];

const GLOSSARY: Record<string, string> = {
  "Machine Learning": "Models learned from data rather than rules written by hand.",
  NLP: "Natural language processing — turning unstructured text into structured signal.",
  "Generative AI": "Language models put to work with grounding and evaluation, not demos.",
  MLOps: "The engineering that keeps a model reproducible, deployable, and monitored.",
};

const STANDFIRST =
  "Machine Learning, NLP, Generative AI, MLOps, and the data engineering underneath — drawn as the graph they actually form rather than stacked into a wall of logos. Every edge is a relationship the résumé records; every node traces back to the work that evidences it.";

export default function SkillsClient() {
  /* Transient preview state. */
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  /* Sticky, deliberate state. */
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [pinnedSkillId, setPinnedSkillId] = useState<string | null>(null);

  const activeCategory = hoveredCategory ?? selectedCategory;
  const activeSkillId = hoveredSkillId ?? pinnedSkillId;
  const activeSkill = activeSkillId ? nodeById.get(activeSkillId) : undefined;

  /* Selecting a domain retires any pinned skill — otherwise the graph would
     emphasise a node from a cluster the reader just navigated away from. */
  const selectCategory = useCallback((id: string | null) => {
    setSelectedCategory(id);
    setPinnedSkillId(null);
    setHoveredSkillId(null);
  }, []);

  const pinSkill = useCallback((id: string | null) => {
    setPinnedSkillId(id);
  }, []);

  const jumpToSkill = useCallback((id: string) => {
    setHoveredSkillId(null);
    setPinnedSkillId(id);
  }, []);

  const clearReadout = useCallback(() => {
    setPinnedSkillId(null);
    setHoveredSkillId(null);
  }, []);

  return (
    <>
      <PageHeader
        index="03"
        eyebrow="SKILLS"
        title="A connected stack, not a list."
        standfirst={
          <LiveCopy text={STANDFIRST} phrases={liveKeywords} glossary={GLOSSARY} />
        }
      >
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {HEADER_STATS.map((metric, i) => (
            <StatTile key={metric.label} metric={metric} index={i} size="compact" />
          ))}
        </div>
      </PageHeader>

      {/* ---------------------------------------------------------------- */}
      {/*  The constellation                                               */}
      {/* ---------------------------------------------------------------- */}
      <Section id="constellation" className="pt-10 sm:pt-14">
        <div
          aria-hidden
          className="cursor-spotlight pointer-events-none absolute inset-0 -z-10"
        />

        <Container size="wide">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <EyebrowLabel index="03.1">The constellation</EyebrowLabel>
              <KineticText
                as="h2"
                onScroll
                text="Every skill, and what it touches"
                stagger={0.016}
                className="mt-5 max-w-2xl text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] text-ink"
              />
            </div>

            <p className="max-w-md text-sm leading-relaxed text-ink-2 lg:text-right">
              Clusters are domains. Lines are relationships between two named
              technologies. Hover a node to isolate it and its direct links;
              choose a domain to pull that cluster out to full size.
            </p>
          </div>

          <CategoryFilterRow
            className="mt-10"
            selected={selectedCategory}
            onSelect={selectCategory}
            onHover={setHoveredCategory}
          />

          {/* The graph only earns its place once the canvas is wide enough for
              12px cluster labels — below ~1024px it degrades into a smudge, so
              the accordion takes over instead. The read-out moves alongside
              only at xl, where taking 20rem off the graph still leaves it
              legible. */}
          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
            {/* Hidden, not unmounted: its own observer parks the loop when the
                element is display:none. */}
            <div className="hidden lg:block">
              <GlassCard className="p-5 sm:p-7">
                <SkillConstellation
                  activeCategory={activeCategory}
                  selectedCategory={selectedCategory}
                  activeSkillId={activeSkillId}
                  hoveredSkillId={hoveredSkillId}
                  pinnedSkillId={pinnedSkillId}
                  onSkillHover={setHoveredSkillId}
                  onSkillPin={pinSkill}
                  onCategorySelect={selectCategory}
                />
              </GlassCard>
            </div>

            {/* Phones and portrait tablets get the same data as an accordion. */}
            <MobileClusters
              className="lg:hidden"
              selectedCategory={selectedCategory}
              activeSkillId={activeSkillId}
              onCategorySelect={selectCategory}
              onSkillPin={pinSkill}
            />

            <SkillReadout
              skill={activeSkill}
              pinned={Boolean(pinnedSkillId) && !hoveredSkillId}
              onSelectSkill={jumpToSkill}
              onClear={clearReadout}
            />
          </div>

          <p className="sr-only-abs">
            The constellation is a decorative rendering of the skill list. The
            same {totalSkillCount} technologies, their domains, and their
            relationships are available as text in the domain cards below.
          </p>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- */}
      {/*  Domain cards                                                    */}
      {/* ---------------------------------------------------------------- */}
      <Section className="pt-4 sm:pt-6">
        <Container size="wide">
          <GradientRule className="mb-16" />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <EyebrowLabel index="03.2">Domains</EyebrowLabel>
              <KineticText
                as="h2"
                onScroll
                text="Eight domains, in their own words"
                stagger={0.016}
                className="mt-5 max-w-2xl text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] text-ink"
              />
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-2 lg:text-right">
              Hovering a card lights its cluster in the constellation above.
              Selecting a chip loads that technology into the read-out, with
              every role and project whose stack records it.
            </p>
          </div>

          <div className="mt-12">
            <CategoryPanels
              activeCategory={activeCategory}
              selectedCategory={selectedCategory}
              activeSkillId={activeSkillId}
              onCategoryHover={setHoveredCategory}
              onCategorySelect={selectCategory}
              onSkillHover={setHoveredSkillId}
              onSkillPin={pinSkill}
            />
          </div>
        </Container>
      </Section>

      {/* ---------------------------------------------------------------- */}
      {/*  The bench                                                       */}
      {/* ---------------------------------------------------------------- */}
      <Section className="pt-4 pb-28 sm:pt-6 sm:pb-36">
        <Container size="wide">
          <ToolingStrip />
        </Container>
      </Section>
    </>
  );
}
