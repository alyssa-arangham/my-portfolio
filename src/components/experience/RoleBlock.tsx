"use client";

import { AnimatePresence, motion } from "framer-motion";
import { liveKeywords, type Role } from "@/content/resume";
import { LiveCopy } from "@/components/fx/LiveWord";
import MetricTile from "./MetricTile";
import { EASE } from "@/lib/motion";

/** Definitions only — never a claim about the work itself. */
const GLOSSARY: Record<string, string> = {
  NLP: "Natural language processing — turning unstructured text into structured signal.",
  MLOps: "The tooling and process that keeps a trained model running in production.",
  "Machine Learning": "Models that learn their rules from data rather than being written by hand.",
  "Generative AI": "Models that produce new text, code, or structure rather than only scoring it.",
};

/**
 * One role inside a company card. Numerator holds two of these — the promotion
 * and the role it was promoted from — so a role is its own unit: title, period,
 * its own metric row, and its own collapsible bullet list.
 *
 * `expanded` is owned by the parent card so every role in a company opens as
 * one gesture, but each keeps a distinct panel id for `aria-controls`.
 */
export default function RoleBlock({
  role,
  panelId,
  expanded,
  reduced,
  showConnector,
}: {
  role: Role;
  panelId: string;
  expanded: boolean;
  reduced: boolean;
  /** Draw the rail down to the next role — false on the last one. */
  showConnector: boolean;
}) {
  const metrics = role.metrics ?? [];

  return (
    <div className="relative pl-5">
      {/* Sub-entry marker: a smaller echo of the spine node outside the card. */}
      <span
        aria-hidden
        className="absolute left-0 top-[0.5rem] h-1.5 w-1.5 rounded-full bg-violet-500 ring-4 ring-violet-100"
      />
      {showConnector && (
        <span
          aria-hidden
          className="absolute bottom-[-1.25rem] left-[2.5px] top-[1.15rem] w-px bg-gradient-to-b from-violet-200 to-violet-100"
        />
      )}

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="font-display text-[15px] font-semibold tracking-tight text-ink sm:text-base">
          {role.title}
        </h4>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-4">
          {role.period}
        </span>
      </div>

      {/* One column on a 360px phone: two would squeeze "100M+" into ~77px of
          tile and break every mono label across four lines. */}
      {metrics.length > 0 && (
        <div
          className={`mt-3.5 grid gap-2.5 ${
            metrics.length === 1
              ? "max-w-[15rem] grid-cols-1"
              : "grid-cols-1 sm:grid-cols-2"
          }`}
        >
          {metrics.map((metric, i) => (
            <MetricTile key={metric.label} metric={metric} index={i} />
          ))}
        </div>
      )}

      {/* Stable wrapper so `aria-controls` always resolves, even collapsed. */}
      <div id={panelId}>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="bullets"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: { duration: reduced ? 0 : 0.5, ease: EASE.outExpo },
                opacity: { duration: reduced ? 0 : 0.32, ease: "linear" },
              }}
              className="overflow-hidden"
            >
              <ul className="mt-4 space-y-2.5 border-t border-violet-100 pt-4">
                {role.bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="relative pl-4 text-sm leading-relaxed text-ink-2"
                  >
                    <span
                      aria-hidden
                      className="absolute left-0 top-[0.62em] h-1 w-1 rounded-full bg-violet-400"
                    />
                    <LiveCopy text={bullet} phrases={liveKeywords} glossary={GLOSSARY} />
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
