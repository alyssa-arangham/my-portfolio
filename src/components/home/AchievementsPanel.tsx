"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { headlineStats } from "@/content/resume";
import {
  Container,
  EyebrowLabel,
  GlassCard,
  Section,
} from "@/components/ui/primitives";
import StatTile from "@/components/ui/StatTile";
import Reveal from "@/components/fx/Reveal";
import { EASE } from "@/lib/motion";
import StatusDot from "./StatusDot";
import { ArrowIcon } from "./icons";

/**
 * The headline numbers, dressed as an instrument panel rather than a stat row:
 * mono chrome, a hairline lab grid, a status light, and a console readout at the
 * foot that echoes whichever tile the pointer is over.
 *
 * The tiles themselves are the shared <StatTile> — a stat tile is the right form
 * for a single headline number, and four unrelated figures must never be forced
 * into a bar chart just because a chart looks busier.
 */
export default function AchievementsPanel() {
  const [active, setActive] = useState<number | null>(null);
  const selected = active === null ? null : headlineStats[active];

  return (
    <Section id="track-record">
      <Container>
        <Reveal>
          <EyebrowLabel index="01">Track record</EyebrowLabel>
          <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] tracking-tight text-ink">
            Four numbers that{" "}
            <span className="text-gradient">survived production</span>.
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-ink-2">
            Not a portfolio of demos. Each of these came out of a system that
            shipped, ran on a schedule, and had someone downstream depending on
            it.
          </p>
        </Reveal>

        <Reveal delay={0.12} className="mt-10">
          <GlassCard strong className="overflow-hidden">
            {/* --- Panel chrome ------------------------------------------- */}
            <div className="flex items-center justify-between gap-4 border-b border-violet-200/60 px-5 py-3.5 sm:px-7">
              <div className="flex items-center gap-2.5">
                <StatusDot />
                <span className="label-mono">Model registry</span>
              </div>
              <span className="label-mono hidden sm:block">
                {headlineStats.length} tracked metrics
              </span>
            </div>

            {/* --- Tiles --------------------------------------------------- */}
            <div className="relative">
              {/* Faint on purpose: the tiles are translucent glass, and at full
                  strength a gridline reads as a strikethrough across the big
                  figures. */}
              <div
                aria-hidden
                className="lab-grid pointer-events-none absolute inset-0 opacity-30"
              />
              <div
                aria-hidden
                className="cursor-spotlight pointer-events-none absolute inset-0"
              />

              <div
                className="relative grid gap-4 p-5 sm:grid-cols-2 sm:p-7 xl:grid-cols-4"
                onPointerLeave={() => setActive(null)}
              >
                {headlineStats.map((metric, i) => (
                  <div
                    key={metric.label}
                    onPointerEnter={() => setActive(i)}
                    className="h-full"
                  >
                    <StatTile
                      metric={metric}
                      index={i}
                      size="large"
                      className="h-full"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* --- Console readout ---------------------------------------- */}
            <div className="flex items-center gap-3 border-t border-violet-200/60 px-5 py-3.5 sm:px-7">
              <span
                aria-hidden
                className="font-mono text-[11px] font-medium text-violet-500"
              >
                &gt;
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={selected ? selected.label : "idle"}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.24, ease: EASE.outExpo }}
                  className="label-mono truncate"
                >
                  {selected
                    ? `${selected.label} — ${selected.detail ?? "verified"}`
                    : "every figure traces to a line on the résumé"}
                </motion.span>
              </AnimatePresence>

              <Link
                href="/about"
                data-cursor="link"
                className="ml-auto hidden shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3 transition-colors hover:text-violet-700 sm:inline-flex"
              >
                Provenance
                <ArrowIcon className="h-3 w-3" />
              </Link>
            </div>
          </GlassCard>
        </Reveal>
      </Container>
    </Section>
  );
}
