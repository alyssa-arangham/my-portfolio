"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Reveal, { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import {
  Container,
  EyebrowLabel,
  GradientRule,
  Section,
} from "@/components/ui/primitives";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { education, ongoingPractice } from "@/content/resume";
import { SPRING } from "@/lib/motion";

/**
 * CREDENTIALS
 *
 * The formal record, set like entries in a lab logbook: a stamped seal, the
 * dates in mono, the institution in the display face. Underneath it, the
 * standing practice — the part of the education that never finished.
 *
 * Both blocks share one bounded panel on purpose. They are the same claim in
 * two tenses, and splitting them into separate sections would imply the
 * qualification stopped mattering the day it was awarded.
 */
export default function Credentials() {
  return (
    <Section id="credentials">
      <Container>
        <Reveal direction="up">
          <div className="relative overflow-hidden rounded-[28px] border border-violet-200/70 bg-canvas-2/70 p-5 sm:p-8 lg:p-10">
            <div
              aria-hidden
              className="lab-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(110%_85%_at_0%_0%,#000,transparent)]"
            />

            {/* ------------------------------------------------ panel header */}
            <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <div>
                <EyebrowLabel index="01.5">Credentials</EyebrowLabel>
                <h2 className="mt-4 font-display text-[clamp(1.5rem,2.8vw,2rem)] font-semibold tracking-tight text-ink">
                  Where the training came from
                </h2>
              </div>
              <p className="max-w-xs text-[13px] leading-relaxed text-ink-3">
                Two formal entries, and four habits that never got a
                certificate.
              </p>
            </div>

            {/* --------------------------------------------------- education */}
            <ol className="relative mt-8 sm:mt-10">
              {education.map((entry, index) => (
                <CredentialRow
                  key={entry.institution}
                  index={index}
                  institution={entry.institution}
                  credential={entry.credential}
                  location={entry.location}
                  period={entry.period}
                />
              ))}
            </ol>

            <GradientRule className="relative mt-2" />

            {/* -------------------------------------------- standing practice */}
            <div className="relative mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <h3 className="label-mono">Still running</h3>
                <p className="text-[13px] text-ink-3">
                  The lab notebook behind these lives on the{" "}
                  <Link
                    href="/research"
                    data-cursor="link"
                    className="font-medium text-violet-700 underline decoration-violet-300 underline-offset-4 transition-colors hover:text-violet-900 hover:decoration-violet-500"
                  >
                    AI Lab
                  </Link>
                  .
                </p>
              </div>

              <RevealGroup
                stagger={0.07}
                className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3"
              >
                {ongoingPractice.map((practice) => (
                  <RevealItem key={practice.id}>
                    <div className="group h-full rounded-2xl bg-white/65 p-4 ring-1 ring-violet-200/70 transition-shadow duration-500 hover:shadow-glass">
                      <span className="label-mono">{practice.label}</span>
                      <p className="mt-2 font-display text-[15px] font-semibold leading-snug text-ink">
                        {practice.value}
                      </p>
                      <p className="mt-1.5 text-xs leading-snug text-ink-3">
                        {practice.detail}
                      </p>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */

function CredentialRow({
  institution,
  credential,
  location,
  period,
  index,
}: {
  institution: string;
  credential: string;
  location: string;
  period: string;
  index: number;
}) {
  const reduced = usePrefersReducedMotion();

  return (
    <motion.li
      whileHover={reduced ? undefined : { x: 4 }}
      transition={SPRING.soft}
      className="grid gap-x-6 gap-y-3 border-t border-violet-200/60 py-6 first:border-t-0 first:pt-0 sm:grid-cols-[13rem_1fr] sm:py-7"
    >
      <div className="flex items-center gap-3">
        <Seal index={index} />
        <span className="tabular font-mono text-[11px] tracking-wide text-violet-700">
          {period}
        </span>
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-ink sm:text-xl">
          {institution}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{credential}</p>
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-4">
          {location}
        </p>
      </div>
    </motion.li>
  );
}

/**
 * A stamped seal — concentric rings with a notched outer ring, drawn rather
 * than imported so it inherits the palette and costs no request.
 */
function Seal({ index }: { index: number }) {
  return (
    <span
      aria-hidden
      className="relative flex h-9 w-9 shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 36 36" className="h-9 w-9">
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="var(--color-violet-300)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle
          cx="18"
          cy="18"
          r="11"
          fill="var(--color-violet-100)"
          stroke="var(--color-violet-400)"
          strokeWidth="1"
        />
        {/* The inner mark differs per entry so the two rows are distinguishable
            at a glance without a second label. */}
        {index === 0 ? (
          <path
            d="M18 12.5 L23 21.5 L13 21.5 Z"
            fill="var(--color-violet-700)"
            fillOpacity="0.85"
          />
        ) : (
          <rect
            x="14.5"
            y="14.5"
            width="7"
            height="7"
            rx="1"
            fill="var(--color-violet-700)"
            fillOpacity="0.85"
            transform="rotate(45 18 18)"
          />
        )}
      </svg>
    </span>
  );
}
