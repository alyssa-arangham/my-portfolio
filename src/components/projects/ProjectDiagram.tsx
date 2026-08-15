"use client";

import type { ProjectVisual } from "@/content/resume";
import RetrievalDiagram from "./diagrams/RetrievalDiagram";
import AttentionDiagram from "./diagrams/AttentionDiagram";
import FeaturesDiagram from "./diagrams/FeaturesDiagram";
import ConformalDiagram from "./diagrams/ConformalDiagram";
import UpliftDiagram from "./diagrams/UpliftDiagram";

/**
 * `project.visual` is the only switch: each case study owns a figure built for
 * its own technique, never a generic chart with the numbers swapped out.
 */
const DIAGRAMS: Record<ProjectVisual, () => React.JSX.Element> = {
  retrieval: RetrievalDiagram,
  attention: AttentionDiagram,
  features: FeaturesDiagram,
  conformal: ConformalDiagram,
  uplift: UpliftDiagram,
};

export default function ProjectDiagram({ visual }: { visual: ProjectVisual }) {
  const Diagram = DIAGRAMS[visual];
  return <Diagram />;
}
