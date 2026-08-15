"use client";

import { AnimatePresence, motion } from "framer-motion";
import { GlassCard, TechChip } from "@/components/ui/primitives";
import { EASE } from "@/lib/motion";
import { clusterById, clusters, nodeById, nodeRadius } from "./skillGraph";

/**
 * The phone-sized constellation.
 *
 * A 45-node force graph on a 360px screen is an unreadable smudge, so below the
 * `md` breakpoint the same data becomes an accordion of clusters. It is not a
 * fallback in the sense of "less" — it carries the identical information
 * (domain, population, adjacency count, cross-domain reach) and drives the same
 * shared read-out state. Open state *is* `selectedCategory`, so the phone view
 * and the desktop graph stay in lockstep.
 */
export default function MobileClusters({
  selectedCategory,
  activeSkillId,
  onCategorySelect,
  onSkillPin,
  className = "",
}: {
  selectedCategory: string | null;
  activeSkillId: string | null;
  onCategorySelect: (id: string | null) => void;
  onSkillPin: (id: string | null) => void;
  className?: string;
}) {
  return (
    <GlassCard className={`overflow-hidden p-1.5 ${className}`}>
      <ul className="divide-y divide-violet-100">
        {clusters.map((cluster) => {
          const open = selectedCategory === cluster.id;
          const bridgeLabels = cluster.bridges
            .map((id) => clusterById.get(id)?.label)
            .filter((label): label is string => Boolean(label));

          return (
            <li key={cluster.id}>
              <h3>
                <button
                  type="button"
                  id={`cluster-toggle-${cluster.id}`}
                  aria-expanded={open}
                  aria-controls={`cluster-panel-${cluster.id}`}
                  onClick={() => onCategorySelect(open ? null : cluster.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-4 text-left transition-colors hover:bg-violet-50/60"
                >
                  <span className="font-mono text-[11px] font-medium text-violet-500">
                    {cluster.index}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-semibold leading-tight text-ink">
                      {cluster.label}
                    </span>
                    {/* Density read: one dot per skill, sized by link count —
                        the same encoding the graph uses. */}
                    <span aria-hidden className="mt-2 flex items-center gap-1">
                      {cluster.nodeIds.map((id) => {
                        const node = nodeById.get(id);
                        if (!node) return null;
                        const size = nodeRadius(node.degree);
                        return (
                          <span
                            key={id}
                            className="rounded-full transition-colors duration-300"
                            style={{
                              width: size,
                              height: size,
                              background: open
                                ? "var(--color-series-1)"
                                : "var(--color-ord-2)",
                            }}
                          />
                        );
                      })}
                    </span>
                  </span>

                  <span className="font-mono text-[11px] text-ink-4 tabular">
                    {cluster.count}
                  </span>

                  <motion.span
                    aria-hidden
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.4, ease: EASE.outExpo }}
                    className="text-ink-4"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M3 5.5 7 9.5l4-4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.span>
                </button>
              </h3>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={`cluster-panel-${cluster.id}`}
                    role="region"
                    aria-labelledby={`cluster-toggle-${cluster.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE.outExpo }}
                    className="overflow-hidden"
                  >
                    <div className="px-3.5 pb-5 pt-1">
                      <p className="text-sm leading-relaxed text-ink-2">
                        {cluster.blurb}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cluster.nodeIds.map((id, i) => {
                          const node = nodeById.get(id);
                          if (!node) return null;
                          const isActive = activeSkillId === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => onSkillPin(isActive ? null : id)}
                              className="rounded-lg"
                              aria-label={`${node.name} — ${node.degree} link${
                                node.degree === 1 ? "" : "s"
                              }`}
                            >
                              <TechChip index={i}>{node.name}</TechChip>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-5 border-t border-violet-100 pt-3">
                        <div className="label-mono text-[10px]">Bridges to</div>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
                          {bridgeLabels.length > 0
                            ? bridgeLabels.join(" · ")
                            : "No cross-domain links recorded."}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </GlassCard>
  );
}
