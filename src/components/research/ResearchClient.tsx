"use client";

import PageHeader from "@/components/ui/PageHeader";
import NeuralField from "@/components/fx/NeuralField";
import { LiveCopy } from "@/components/fx/LiveWord";
import { Container, GradientRule } from "@/components/ui/primitives";
import { liveKeywords } from "@/content/resume";
import ConsoleStrip from "@/components/research/ConsoleStrip";
import ResearchThreads from "@/components/research/ResearchThreads";
import PracticeBench from "@/components/research/PracticeBench";
import SparsityLab from "@/components/research/SparsityLab";
import ExperimentLog from "@/components/research/ExperimentLog";
import OpenQuestions from "@/components/research/OpenQuestions";

/**
 * AI LAB — the whole page reads as one instrument console: numbered panels,
 * mono labels, hairline rules and status readouts, on a bright lavender bench.
 *
 * Order is deliberate. Questions first (why the work exists), then the habit
 * that keeps them coming, then a demo you can actually turn, then the log of
 * what was run, then the questions again as a standing list.
 */

const GLOSSARY: Record<string, string> = {
  Research: "A question narrow enough to test, and a result you publish either way.",
  "Machine Learning": "Models fit to data, then held to a metric that can fail.",
  "Large Language Models": "Transformer models over text, at a scale where behaviour has to be probed rather than assumed.",
};

export default function ResearchClient() {
  return (
    /* `relative` is load-bearing: the page transition wrapper carries a
       transform, so an unanchored absolute backdrop would resolve against it
       unpredictably. */
    <div className="relative">
      {/* Ambient neural texture, confined to the top of the page so the rest
          of the bench stays calm. Self-disables under reduced motion. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70vh] opacity-45"
      >
        <NeuralField density={0.75} />
      </div>

      <PageHeader
        index="05"
        eyebrow="AI Lab"
        title="Open questions, run as experiments"
        standfirst={
          <LiveCopy
            text="Research here means something specific: a question narrow enough to test, a build that can fail, and a write-up that says so when it does. Five threads run through the work — from Large Language Models to causal inference — each anchored to something that shipped, not to a reading list."
            phrases={liveKeywords}
            glossary={GLOSSARY}
          />
        }
      >
        <ConsoleStrip />
      </PageHeader>

      <ResearchThreads />
      <Divider />

      <PracticeBench />
      <Divider />

      <SparsityLab />
      <Divider />

      <ExperimentLog />
      <Divider />

      <OpenQuestions />
    </div>
  );
}

/** Hairline between panels, aligned to the same gutter as the panels. */
function Divider() {
  return (
    <Container size="wide">
      <GradientRule />
    </Container>
  );
}
