"use client";

import { motion } from "framer-motion";
import Reveal from "@/components/fx/Reveal";
import { LiveCopy } from "@/components/fx/LiveWord";
import { Container, EyebrowLabel, Section } from "@/components/ui/primitives";
import { identity } from "@/content/resume";
import { EASE } from "@/lib/motion";
import FloatingSkills from "./FloatingSkills";
import IdentityCard from "./IdentityCard";
import { aboutGlossary, aboutPhrases, summaryBlocks } from "./aboutContent";

/**
 * The opening spread: the professional summary broken into readable beats with
 * its key phrases made hoverable, set against the identity card.
 *
 * The card is sticky from `lg` up so the figure holds while the prose scrolls —
 * the closest thing to a portrait sitting beside a bio.
 */
export default function NarrativeIntro() {
  return (
    <Section className="pt-6 sm:pt-10">
      <FloatingSkills />

      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          {/* ---------------------------------------------------- narrative */}
          <div>
            <Reveal direction="up">
              <EyebrowLabel index="01.1">THE SHORT VERSION</EyebrowLabel>
            </Reveal>

            <div className="mt-7 space-y-6">
              {summaryBlocks.map((block, index) => (
                <Reveal key={index} direction="up" delay={0.08 * index}>
                  <p
                    className={
                      index === 0
                        ? "text-lg leading-[1.75] text-ink-2 sm:text-xl sm:leading-[1.7]"
                        : "text-base leading-[1.8] text-ink-2 sm:text-lg"
                    }
                  >
                    <LiveCopy
                      text={block}
                      phrases={aboutPhrases}
                      glossary={aboutGlossary}
                    />
                  </p>
                </Reveal>
              ))}
            </div>

            {/* The value proposition, given the weight of a pull quote. */}
            <Reveal direction="up" delay={0.28}>
              <figure className="relative mt-10 pl-6 sm:pl-8">
                <motion.span
                  aria-hidden
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, margin: "-15%" }}
                  transition={{ duration: 0.9, ease: EASE.outExpo }}
                  className="absolute left-0 top-0 h-full w-[3px] origin-top rounded-full bg-gradient-to-b from-violet-500 via-neon to-violet-300"
                />
                <blockquote className="font-display text-xl font-medium leading-[1.45] tracking-tight text-gradient-soft sm:text-2xl">
                  {identity.valueProp}
                </blockquote>
                <figcaption className="mt-3 label-mono">
                  The working definition
                </figcaption>
              </figure>
            </Reveal>
          </div>

          {/* ------------------------------------------------ portrait slot */}
          <IdentityCard />
        </div>
      </Container>
    </Section>
  );
}
