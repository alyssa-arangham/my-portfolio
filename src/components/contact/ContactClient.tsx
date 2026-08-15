"use client";

import { identity, liveKeywords } from "@/content/resume";
import { Container } from "@/components/ui/primitives";
import PageHeader from "@/components/ui/PageHeader";
import { LiveCopy } from "@/components/fx/LiveWord";
import Magnetic from "@/components/fx/Magnetic";
import Reveal from "@/components/fx/Reveal";
import AvailabilityPanel from "./AvailabilityPanel";
import ContactForm from "./ContactForm";
import CopyEmailButton from "./CopyEmailButton";
import SignOff from "./SignOff";
import SocialLinks from "./SocialLinks";
import { ArrowRightIcon } from "./icons";

/** Short expansions for the keywords that appear in the standfirst. */
const GLOSSARY: Record<string, string> = {
  "Machine Learning":
    "Predictive modeling, experimentation, and causal inference over real data.",
  "Generative AI": "Grounded, evaluable LLM systems — retrieval, citation, evaluation.",
  "Production ML": "Models that survive contact with pipelines, schedules, and audits.",
};

export default function ContactClient() {
  return (
    <>
      <PageHeader
        index="06"
        eyebrow="Contact"
        title="Start a conversation."
        standfirst={
          <LiveCopy
            text="A role, a collaboration, or a question about the Machine Learning, Generative AI, and Production ML work on this site. Email is the shortest path — the form below writes the draft for you, and sending stays with you."
            phrases={liveKeywords}
            glossary={GLOSSARY}
          />
        }
      >
        <Reveal delay={0.45} className="mt-9">
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic strength={0.3}>
              <a
                href={`mailto:${identity.email}`}
                data-cursor="link"
                className="inline-flex h-11 items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-700 to-violet-500 px-5 text-sm font-medium text-white shadow-[0_14px_32px_-14px_rgba(109,40,217,0.9)] transition-shadow duration-300 hover:shadow-[0_18px_42px_-14px_rgba(168,85,247,1)]"
              >
                Write an email
                <ArrowRightIcon className="h-4 w-4" />
              </a>
            </Magnetic>

            <CopyEmailButton />

            <span className="hidden font-mono text-[12.5px] text-ink-3 sm:inline">
              {identity.email}
            </span>
          </div>
        </Reveal>
      </PageHeader>

      <section aria-label="Contact details and message form" className="relative pb-20 pt-6 sm:pb-28 sm:pt-10">
        {/* Ambient wash that tracks the pointer on fine-pointer devices. */}
        <div
          aria-hidden
          className="cursor-spotlight pointer-events-none absolute inset-0 -z-10"
        />

        <Container>
          <Reveal>
            <AvailabilityPanel />
          </Reveal>

          {/* min-w-0 on both tracks: the social cards contain non-wrapping
              handles, and an auto grid track sized to their min-content pushes
              the whole column past the viewport on a 360px phone. */}
          <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
            <Reveal className="min-w-0 lg:col-span-7" delay={0.06}>
              <ContactForm />
            </Reveal>

            <div className="min-w-0 lg:col-span-5">
              <SocialLinks />
            </div>
          </div>
        </Container>
      </section>

      <SignOff />
    </>
  );
}
