"use client";

import PageHeader from "@/components/ui/PageHeader";
import LiveWord from "@/components/fx/LiveWord";
import NarrativeIntro from "./NarrativeIntro";
import CareerTimeline from "./CareerTimeline";
import StoryNumbers from "./StoryNumbers";
import HowIWork from "./HowIWork";
import Credentials from "./Credentials";

/**
 * ABOUT — the story, told once and then evidenced three ways.
 *
 * The order is an argument. The summary states the claim, the timeline shows
 * the shape it took, the numbers prove it, the principles explain the method,
 * and the credentials close on where it started. Each block is allowed to be
 * lighter than its dedicated page — the detail lives on /experience, /skills
 * and /research, and this page's job is the through-line between them.
 */
export default function AboutClient() {
  return (
    /* `relative` is load-bearing: the page-transition wrapper carries a
       transform, so the sections' ambient backdrops need a local anchor. */
    <div className="relative">
      <PageHeader
        index="01"
        eyebrow="About"
        title="From framing to production"
        standfirst={
          <>
            Four years, four companies, one direction — pipelines first, then{" "}
            <LiveWord gloss="Systems that infer the rule from the data instead of being handed the rule.">
              Machine Learning
            </LiveWord>{" "}
            over hundreds of millions of rows, then the team that ships it. This
            is the story; every figure in it is a line off the resume.
          </>
        }
      />

      <NarrativeIntro />
      <CareerTimeline />
      <StoryNumbers />
      <HowIWork />
      <Credentials />
    </div>
  );
}
