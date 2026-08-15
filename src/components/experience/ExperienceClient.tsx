"use client";

import PageHeader from "@/components/ui/PageHeader";
import LiveWord from "@/components/fx/LiveWord";
import CareerSummary from "./CareerSummary";
import Timeline from "./Timeline";
import ProjectsCta from "./ProjectsCta";

/**
 * Experience — the interactive record.
 *
 * Order is deliberate: the summary band states the totals, the timeline proves
 * each one, and the CTA hands off to the case studies. Nothing on this page is
 * asserted before it is evidenced.
 */
export default function ExperienceClient() {
  return (
    <>
      <PageHeader
        index="02"
        eyebrow="Experience"
        title="Four chapters, one trajectory."
        standfirst={
          <>
            Pipelines first, then models, then the team that ships them — four
            companies pointing the same direction. Every figure below is a line
            from the resume, and every{" "}
            <LiveWord gloss="Machine learning in production: shipped, monitored, retrained — not a notebook.">
              Production ML
            </LiveWord>{" "}
            claim opens into the work that earned it.
          </>
        }
      />

      <CareerSummary />
      <Timeline />
      <ProjectsCta />
    </>
  );
}
