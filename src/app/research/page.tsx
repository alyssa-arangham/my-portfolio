import type { Metadata } from "next";
import ResearchClient from "@/components/research/ResearchClient";

export const metadata: Metadata = {
  title: "AI Lab",
  description:
    "Five research threads — mechanistic interpretability, conformal uncertainty, LLM grounding, training systems and causal inference — each anchored to a build, plus a lab notebook of five logged experiments.",
  alternates: { canonical: "/research" },
  openGraph: {
    title: "AI Lab — Alisha Arangham",
    description:
      "Research threads, open questions, and an interactive sparsity explainer from a data scientist who reproduces one paper a quarter.",
    url: "/research",
    type: "article",
  },
};

export default function ResearchPage() {
  return <ResearchClient />;
}
