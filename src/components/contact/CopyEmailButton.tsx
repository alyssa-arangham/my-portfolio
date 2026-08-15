"use client";

import { AnimatePresence, motion } from "framer-motion";
import { identity } from "@/content/resume";
import { EASE } from "@/lib/motion";
import { CheckIcon, CopyIcon } from "./icons";
import { useCopy } from "./useCopy";

const LABEL: Record<"idle" | "copied" | "failed", string> = {
  idle: "Copy address",
  copied: "Copied",
  failed: "Couldn't copy",
};

/**
 * Copies the email address to the clipboard, for people who would rather paste
 * it into their own client than trust a `mailto:` handoff.
 *
 * The button's accessible name is fixed via `aria-label` so the animated label
 * swap never renames the control mid-interaction; the state change is
 * announced once, politely, from a sibling live region.
 */
export default function CopyEmailButton({
  className = "",
  tone = "glass",
}: {
  className?: string;
  /** `glass` sits on canvas; `plain` sits inside an already-glassy card. */
  tone?: "glass" | "plain";
}) {
  const { state, copy } = useCopy();
  const Icon = state === "copied" ? CheckIcon : CopyIcon;

  return (
    <span className={`inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => copy(identity.email)}
        data-cursor="link"
        aria-label={`Copy email address ${identity.email} to clipboard`}
        className={`group relative inline-flex h-11 min-w-[10.5rem] items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-300 ${
          tone === "glass"
            ? "glass text-ink-2 hover:text-violet-800"
            : "bg-white/70 text-ink-2 ring-1 ring-violet-200 hover:text-violet-800"
        } ${state === "copied" ? "text-violet-800" : ""}`}
      >
        <motion.span
          key={state}
          initial={{ scale: 0.6, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.35, ease: EASE.outExpo }}
          className={state === "copied" ? "text-series-3" : "text-violet-500"}
        >
          <Icon className="h-4 w-4" />
        </motion.span>

        {/* The label box is fixed-width so the pill never resizes mid-swap. */}
        <span className="relative inline-block h-5 w-[7rem] overflow-hidden text-left">
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={state}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE.outExpo }}
              className="absolute inset-0 flex items-center"
            >
              {LABEL[state]}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>

      <span role="status" aria-live="polite" className="sr-only-abs">
        {state === "copied"
          ? "Email address copied to clipboard."
          : state === "failed"
            ? "Copying failed. The address is shown on screen."
            : ""}
      </span>
    </span>
  );
}
