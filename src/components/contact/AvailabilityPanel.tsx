"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { experience, identity } from "@/content/resume";
import { GlassCard } from "@/components/ui/primitives";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { ClockIcon, PinIcon } from "./icons";

/**
 * The "is she actually around" panel: what she is doing now, where she is, and
 * what time it is there. Every fact is derived from the resume data — the
 * current role is read off `experience[0]`, never restated by hand, so this
 * panel can never drift out of sync with the experience page.
 */
export default function AvailabilityPanel() {
  const currentJob = experience[0];
  const currentRole = currentJob.roles[0];
  const city = identity.location.split(",")[0].trim();

  return (
    <GlassCard strong className="p-6 sm:p-8">
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr] lg:gap-0">
        {/* --- Status ------------------------------------------------------ */}
        <div className="lg:pr-10">
          <div className="flex items-center gap-2.5">
            <StatusDot />
            <span className="label-mono">Currently</span>
          </div>

          <p className="mt-3 text-[17px] font-medium leading-snug text-ink">
            {currentRole.title} at {currentJob.company}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-3">
            {currentJob.domain} · since {currentJob.period.split("—")[0].trim()}
          </p>
        </div>

        {/* --- Location ---------------------------------------------------- */}
        <div className="lg:border-l lg:border-violet-200/70 lg:px-10">
          <div className="flex items-center gap-2.5">
            <PinIcon className="h-4 w-4 text-violet-500" />
            <span className="label-mono">Based in</span>
          </div>
          <p className="mt-3 text-[17px] font-medium leading-snug text-ink">
            {city}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-3">
            {identity.location
              .split(",")
              .slice(1)
              .map((part) => part.trim())
              .join(", ")}
          </p>
        </div>

        {/* --- Local time --------------------------------------------------- */}
        <div className="lg:border-l lg:border-violet-200/70 lg:pl-10">
          <LocalTime city={city} />
        </div>
      </div>

      <p className="mt-7 border-t border-violet-200/60 pt-5 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
        Open to conversations about applied machine learning, NLP, and
        generative-AI systems that have to survive production — and to anything
        on this site you want the long version of.
      </p>
    </GlassCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  Status dot                                                                */
/* -------------------------------------------------------------------------- */

/** Teal (series-3) rather than a generic green: it is the one accent in the
 *  validated palette that reads as "live" without leaving the system. */
function StatusDot() {
  const reduced = usePrefersReducedMotion();

  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
      {!reduced && (
        <motion.span
          aria-hidden
          className="absolute h-2.5 w-2.5 rounded-full bg-series-3"
          animate={{ scale: [1, 2.6], opacity: [0.55, 0] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            ease: "easeOut",
            repeatDelay: 0.35,
          }}
        />
      )}
      <span className="relative h-2.5 w-2.5 rounded-full bg-series-3 ring-2 ring-white/70" />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Live IST clock                                                            */
/* -------------------------------------------------------------------------- */

const PHASES: { until: number; label: string }[] = [
  { until: 5, label: "Night" },
  { until: 12, label: "Morning" },
  { until: 17, label: "Afternoon" },
  { until: 21, label: "Evening" },
  { until: 24, label: "Night" },
];

function LocalTime({ city }: { city: string }) {
  /* Null until the first effect tick. The server has no idea what second it
     is on the client, so rendering a real clock during SSR is a guaranteed
     hydration mismatch — the dashes are the honest placeholder. */
  const [clock, setClock] = useState<{ time: string; hour: number } | null>(null);

  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }),
    []
  );

  useEffect(() => {
    const tick = () => {
      const parts = formatter.formatToParts(new Date());
      const get = (type: Intl.DateTimeFormatPartTypes) =>
        parts.find((p) => p.type === type)?.value ?? "00";
      const hour = get("hour");
      setClock({
        time: `${hour}:${get("minute")}:${get("second")}`,
        hour: Number(hour),
      });
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [formatter]);

  const phase = clock
    ? (PHASES.find((p) => clock.hour < p.until)?.label ?? "Night")
    : null;

  return (
    <div>
      <div className="flex items-center gap-2.5">
        <ClockIcon className="h-4 w-4 text-violet-500" />
        <span className="label-mono">Local time</span>
      </div>

      {/* aria-live stays off: a per-second announcement would be unusable.
          The value is still in the DOM for anyone who navigates to it. */}
      <p className="tabular mt-3 font-mono text-[26px] font-medium leading-none tracking-tight text-ink">
        {clock ? clock.time : "--:--:--"}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-3">
        IST · UTC+5:30
        {phase && (
          <>
            {" · "}
            <span className="text-ink-2">
              {phase} in {city}
            </span>
          </>
        )}
      </p>
    </div>
  );
}
