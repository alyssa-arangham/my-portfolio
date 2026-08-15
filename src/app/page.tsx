import type { Metadata } from "next";
import HomeClient from "@/components/home/HomeClient";
import { identity } from "@/content/resume";

/**
 * The root page keeps the layout's full default title rather than taking the
 * "%s — Alisha Arangham" template — "Home — Alisha Arangham" is a worse search
 * result than the name and role.
 */
export const metadata: Metadata = {
  title: { absolute: `${identity.name} — ${identity.role}` },
  description:
    "Alisha Arangham is a Data Scientist in Bengaluru working on machine learning, NLP and generative AI — 100M+ purchase records modeled, an 8-person team led, and models taken from framing to production.",
};

export default function HomePage() {
  return <HomeClient />;
}
