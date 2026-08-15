import type { Metadata } from "next";
import SkillsClient from "@/components/skills/SkillsClient";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "An interactive constellation of Alisha Arangham's technology stack — 45 skills across eight domains, wired by their real relationships and cross-referenced to the roles and projects that evidence them.",
};

export default function SkillsPage() {
  return <SkillsClient />;
}
