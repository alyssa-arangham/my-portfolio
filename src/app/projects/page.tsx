import type { Metadata } from "next";
import ProjectsClient from "@/components/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Five case studies in depth — a regulatory RAG assistant with span-level citations, a transformer built from first principles, sparse-autoencoder interpretability, conformal risk control for credit decisioning, and uplift modeling for promotion targeting.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects — Alisha Arangham",
    description:
      "Five deep builds in machine learning, generative AI, interpretability and causal inference — each written up with its problem, method, figure and measured impact.",
    url: "/projects",
  },
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}
