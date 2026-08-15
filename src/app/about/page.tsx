import type { Metadata } from "next";
import AboutClient from "@/components/about/AboutClient";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story behind Alisha Arangham's four years in data — a scroll-driven arc from a first modeling internship to leading an 8-person data science team, with the numbers, working principles and credentials that back it.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About — Alisha Arangham",
    description:
      "From data pipelines to production machine learning: the career arc, the figures behind it, and the four rules the work runs on.",
    url: "/about",
    type: "profile",
  },
};

export default function AboutPage() {
  return <AboutClient />;
}
