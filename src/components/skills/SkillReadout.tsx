"use client";

import { AnimatePresence, motion } from "framer-motion";
import Counter from "@/components/fx/Counter";
import { Chip, GlassCard } from "@/components/ui/primitives";
import { totalSkillCount } from "@/content/resume";
import { EASE } from "@/lib/motion";
import {
  bridgeCount,
  clusters,
  edgeCount,
  maxDegree,
  mostConnected,
  nodeById,
  type GraphNode,
} from "./skillGraph";

/**
 * The context read-out.
 *
 * The résumé records no proficiency levels and no years-per-skill, so this
 * panel refuses to invent them — no percentage bars, no star ratings. What it
 * shows instead is verifiable: which domain the skill belongs to, what it is
 * wired to inside the graph, and every engagement or project whose recorded
 * stack actually contains it. Absence of evidence is stated plainly rather
 * than papered over.
 */

export default function SkillReadout({
  skill,
  pinned,
  onSelectSkill,
  onClear,
  className = "",
}: {
  skill: GraphNode | undefined;
  pinned: boolean;
  onSelectSkill: (id: string) => void;
  onClear: () => void;
  className?: string;
}) {
  return (
    <GlassCard className={`flex min-h-[24rem] flex-col p-5 sm:p-6 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="label-mono">Read-out</span>
        <AnimatePresence>
          {skill && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              type="button"
              onClick={onClear}
              className="rounded-full px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3 transition-colors hover:text-violet-700"
            >
              {pinned ? "Unpin" : "Clear"}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {skill ? (
          <motion.div
            key={skill.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: EASE.outExpo }}
            /* Capped so the panel still reads as a column when it spans the
               full grid width between lg and xl. */
            className="mt-4 flex w-full max-w-md flex-1 flex-col"
          >
            <h3 className="font-display text-2xl font-semibold leading-tight text-ink">
              {skill.name}
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Chip tone="violet">{skill.categoryLabel}</Chip>
              <Chip tone="outline">
                {skill.degree} {skill.degree === 1 ? "link" : "links"}
              </Chip>
            </div>

            {/* --- Adjacency ------------------------------------------------ */}
            <div className="mt-6">
              <div className="label-mono">Connected to</div>
              {skill.neighbors.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {skill.neighbors.map((id) => {
                    const neighbor = nodeById.get(id);
                    if (!neighbor) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectSkill(id)}
                        className="rounded-lg bg-white/70 px-2.5 py-1 font-mono text-[11px] text-ink-2 ring-1 ring-violet-200/80 transition-all hover:-translate-y-0.5 hover:text-violet-800 hover:shadow-[0_6px_18px_-6px_rgba(124,58,237,0.45)] hover:ring-violet-400"
                      >
                        {neighbor.name}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-ink-3">
                  Stands on its own in the graph — no adjacency recorded.
                </p>
              )}
            </div>

            {/* --- Evidence ------------------------------------------------- */}
            <div className="mt-6 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="label-mono">Evidenced by</span>
                <span className="font-mono text-[11px] text-ink-4 tabular">
                  {skill.evidence.length}
                </span>
              </div>

              {skill.evidence.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5">
                  {skill.evidence.map((item, i) => (
                    <motion.li
                      key={`${item.kind}-${item.label}`}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.06 + i * 0.05,
                        ease: EASE.outExpo,
                      }}
                      className="flex items-start gap-3 rounded-lg bg-canvas-2/60 px-3 py-2 ring-1 ring-violet-100"
                    >
                      <span
                        aria-hidden
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          background:
                            item.kind === "role"
                              ? "var(--color-series-1)"
                              : "var(--color-ord-2)",
                        }}
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium leading-snug text-ink">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-4">
                          {item.kind === "role" ? "Role" : "Project"} · {item.detail}
                        </span>
                      </span>
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 rounded-lg bg-canvas-2/60 px-3 py-2.5 text-xs leading-relaxed text-ink-3 ring-1 ring-violet-100">
                  In the toolkit, but not tagged on any listed engagement stack.
                  Recorded as-is rather than dressed up.
                </p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: EASE.outExpo }}
            /* Capped so the panel still reads as a column when it spans the
               full grid width between lg and xl. */
            className="mt-4 flex w-full max-w-md flex-1 flex-col"
          >
            <div className="font-display text-[clamp(3rem,7vw,4rem)] font-semibold leading-none tracking-tight text-ink">
              <Counter value={totalSkillCount} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              technologies across {clusters.length} domains, wired together by{" "}
              {edgeCount} recorded relationships — {bridgeCount} of which cross a
              domain boundary.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-violet-100 pt-5">
              <div>
                <dt className="label-mono">Domains</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink tabular">
                  <Counter value={clusters.length} />
                </dd>
              </div>
              <div>
                <dt className="label-mono">Links</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink tabular">
                  <Counter value={edgeCount} />
                </dd>
              </div>
            </dl>

            {/* The hubs. One measure, one series, so one colour — bar length
                carries the magnitude and the name carries the identity. */}
            <div className="mt-6 border-t border-violet-100 pt-5">
              <div className="label-mono">Most connected</div>
              <ul className="mt-3 space-y-1.5">
                {mostConnected.map((hub, i) => (
                  <li key={hub.id}>
                    <button
                      type="button"
                      onClick={() => onSelectSkill(hub.id)}
                      className="group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-violet-50"
                    >
                      <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2 transition-colors group-hover:text-ink">
                        {hub.name}
                      </span>
                      <span
                        aria-hidden
                        className="h-[3px] shrink-0 rounded-full"
                        style={{
                          width: `${(hub.degree / maxDegree) * 56}px`,
                          background: "var(--color-ord-3)",
                        }}
                      />
                      <span className="w-4 shrink-0 text-right font-mono text-[11px] text-ink-4 tabular">
                        {hub.degree}
                      </span>
                    </button>
                    {i === mostConnected.length - 1 && (
                      <span className="sr-only-abs">
                        Ranked by number of recorded links in the skill graph.
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-auto pt-6 text-xs leading-relaxed text-ink-3">
              Hover a node for its domain. Select one to see every role and
              project whose recorded stack contains it. No proficiency scores
              here — the résumé does not record any, so none are invented.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
