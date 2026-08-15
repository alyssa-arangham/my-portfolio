"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { projects, researchThreads, ongoingPractice } from "@/content/resume";
import { EASE } from "@/lib/motion";
import { Readout, StatusDot } from "@/components/research/LabChrome";

/**
 * The status bar that sits directly under the page header — the strip of
 * readouts you'd find along the top of a real instrument.
 *
 * Every figure here is *counted* from the content, never asserted: threads,
 * experiments and distinct methods are derived at module scope so they can
 * never drift out of sync with `resume.ts`.
 */

const METHOD_COUNT = new Set(researchThreads.flatMap((t) => t.methods)).size;
const CADENCE =
  ongoingPractice.find((p) => p.id === "papers")?.value ?? "One per quarter";

const pad = (n: number) => String(n).padStart(2, "0");

export default function ConsoleStrip() {
  /* Rendered null-first so server and client markup agree; the clock only
     exists after hydration. Minute resolution on purpose — a ticking seconds
     counter is a distraction, a slow one reads as "live". */
  const [clock, setClock] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(`${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())} UTC`);
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5, ease: EASE.outExpo }}
      className="edge-light glass mt-12 rounded-2xl px-5 py-4 sm:mt-14 sm:px-7 sm:py-5"
    >
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <div className="flex items-center gap-2.5">
          <StatusDot />
          <span className="label-mono text-[10px] text-ink-3">Bench online</span>
        </div>

        <span aria-hidden className="hidden h-8 w-px bg-violet-200/70 sm:block" />

        <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-9">
          <Readout label="Threads" value={pad(researchThreads.length)} />
          <Readout label="Experiments" value={pad(projects.length)} />
          <Readout label="Methods logged" value={pad(METHOD_COUNT)} />
          <Readout label="Paper cadence" value={CADENCE} />
          <Readout label="Bench clock" value={clock ?? "—— UTC"} />
        </div>
      </div>
    </motion.div>
  );
}
