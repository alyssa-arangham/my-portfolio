import type { Metadata } from "next";
import ExperienceClient from "@/components/experience/ExperienceClient";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "An interactive timeline of Alisha Arangham's four chapters in data — Lynx Analytics, Genpact, Numerator, and Synechron — from a first modeling internship to leading an 8-person data science team.",
};

export default function ExperiencePage() {
  return <ExperienceClient />;
}
