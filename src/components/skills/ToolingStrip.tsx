"use client";

import Reveal from "@/components/fx/Reveal";
import { GlassCard, TechChip } from "@/components/ui/primitives";
import { toolingSkills } from "@/content/resume";
import { toolingBridges } from "./skillGraph";

/**
 * Visualization & tools — deliberately outside the eight domains, because the
 * résumé keeps it separate. It still touches the graph: any `links` target that
 * resolves to a tool rather than a domain skill is surfaced here as a bridge,
 * so nothing in the source data quietly disappears.
 */
export default function ToolingStrip() {
  return (
    <Reveal>
      <GlassCard className="relative p-6 sm:p-8">
        <div
          aria-hidden
          className="lab-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(90deg,#000,transparent_70%)]"
        />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start lg:gap-12">
          <div>
            <span className="label-mono">09 / Bench</span>
            <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
              {toolingSkills.label}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              {toolingSkills.blurb}
            </p>

            {toolingBridges.length > 0 && (
              <p className="mt-5 border-t border-violet-100 pt-4 font-mono text-[11px] leading-relaxed text-ink-3">
                {toolingBridges.map((bridge, i) => (
                  <span key={`${bridge.from}-${bridge.to}`}>
                    {i > 0 && <span className="text-ink-4"> · </span>}
                    {bridge.from}
                    <span className="mx-1.5 text-violet-500">→</span>
                    {bridge.to}
                  </span>
                ))}
                <span className="ml-2 text-ink-4">
                  reaches in from the constellation
                </span>
              </p>
            )}
          </div>

          {/* TechChip already owns its own staggered entrance — no second
              wrapper animation, or the two fight over `y`. */}
          <div className="flex flex-wrap gap-2 self-center">
            {toolingSkills.skills.map((tool, i) => (
              <TechChip key={tool} index={i}>
                {tool}
              </TechChip>
            ))}
          </div>
        </div>
      </GlassCard>
    </Reveal>
  );
}
