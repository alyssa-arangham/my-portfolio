"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";

/**
 * The audit trail.
 *
 * Everything above this control is a re-articulation of the résumé; this
 * expands to the verbatim source lines so a reader can check the framing
 * against the claim. That is the entire reason it exists, so the heading says
 * "Source lines" and nothing more decorative.
 */
export default function CaseStudyDisclosure({
  bullets,
  topics,
}: {
  bullets: string[];
  topics: string[];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        data-cursor="view"
        data-cursor-label={open ? "Collapse" : "Expand"}
        className="group inline-flex items-center gap-3 rounded-full bg-white/70 py-2 pl-4 pr-3 text-[13px] font-medium text-ink-2 ring-1 ring-violet-200 transition-all hover:text-violet-700 hover:ring-violet-400 hover:shadow-[0_8px_24px_-10px_rgba(124,58,237,0.5)]"
      >
        {open ? "Hide the full write-up" : "Read the full write-up"}
        <motion.span
          aria-hidden
          className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 text-violet-700"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.4, ease: EASE.outExpo }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
            <path
              d="M6 1v10M1 6h10"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.55, ease: EASE.outExpo },
              opacity: { duration: 0.35, ease: EASE.outExpo },
            }}
            className="overflow-hidden"
          >
            <div className="edge-light glass mt-5 rounded-[20px] p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="label-mono">Source lines</span>
                <span className="h-px flex-1 bg-gradient-to-r from-violet-200 to-transparent" />
              </div>

              <ul className="mt-5 space-y-4">
                {bullets.map((line, i) => (
                  <motion.li
                    key={line}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.12 + i * 0.07,
                      ease: EASE.outExpo,
                    }}
                    className="flex gap-4"
                  >
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                    <span className="text-[14.5px] leading-relaxed text-ink-2">
                      {line}
                    </span>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-violet-200/60 pt-5">
                <span className="label-mono mr-1">Topics</span>
                {topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full bg-canvas-3/70 px-2.5 py-1 font-mono text-[11px] text-ink-2"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
