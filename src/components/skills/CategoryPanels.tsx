"use client";

import { motion } from "framer-motion";
import Reveal from "@/components/fx/Reveal";
import TiltCard from "@/components/fx/TiltCard";
import { GlassCard, TechChip } from "@/components/ui/primitives";
import { EASE } from "@/lib/motion";
import { clusterById, clusters, nodeById, nodeRadius, type Cluster } from "./skillGraph";

/**
 * One card per domain. These are the accessible, text-first counterpart to the
 * constellation — every node in the graph appears here as a real, focusable
 * control, and hovering either surface drives the same emphasis state.
 */
export default function CategoryPanels({
  activeCategory,
  selectedCategory,
  activeSkillId,
  onCategoryHover,
  onCategorySelect,
  onSkillHover,
  onSkillPin,
}: {
  activeCategory: string | null;
  selectedCategory: string | null;
  activeSkillId: string | null;
  onCategoryHover: (id: string | null) => void;
  onCategorySelect: (id: string | null) => void;
  onSkillHover: (id: string | null) => void;
  onSkillPin: (id: string | null) => void;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {clusters.map((cluster, i) => (
        <Reveal key={cluster.id} delay={i * 0.05} className="h-full">
          <CategoryCard
            cluster={cluster}
            active={activeCategory === cluster.id}
            selected={selectedCategory === cluster.id}
            activeSkillId={activeSkillId}
            onCategoryHover={onCategoryHover}
            onCategorySelect={onCategorySelect}
            onSkillHover={onSkillHover}
            onSkillPin={onSkillPin}
          />
        </Reveal>
      ))}
    </div>
  );
}

function CategoryCard({
  cluster,
  active,
  selected,
  activeSkillId,
  onCategoryHover,
  onCategorySelect,
  onSkillHover,
  onSkillPin,
}: {
  cluster: Cluster;
  active: boolean;
  selected: boolean;
  activeSkillId: string | null;
  onCategoryHover: (id: string | null) => void;
  onCategorySelect: (id: string | null) => void;
  onSkillHover: (id: string | null) => void;
  onSkillPin: (id: string | null) => void;
}) {
  const bridgeLabels = cluster.bridges
    .map((id) => clusterById.get(id)?.label)
    .filter((label): label is string => Boolean(label));

  return (
    <TiltCard max={5} scale={1.012} className="h-full">
      <div
        onPointerEnter={() => onCategoryHover(cluster.id)}
        onPointerLeave={() => onCategoryHover(null)}
        className="h-full"
      >
        <GlassCard
          className={`flex h-full flex-col p-5 transition-shadow duration-500 ${
            active ? "shadow-lift" : ""
          }`}
        >
          {/* Emphasis wash — the card answers the graph. */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            animate={{ opacity: active ? 1 : 0 }}
            transition={{ duration: 0.4, ease: EASE.outExpo }}
            style={{
              background:
                "radial-gradient(120% 80% at 0% 0%, rgba(168,85,247,0.14), transparent 62%)",
            }}
          />

          <div className="flex items-start justify-between gap-3">
            <span className="font-mono text-[11px] font-medium text-violet-500">
              {cluster.index}
            </span>
            <span className="font-mono text-[11px] text-ink-4 tabular">
              {cluster.count} skills
            </span>
          </div>

          <h3 className="mt-3 font-display text-xl font-semibold leading-tight text-ink">
            {cluster.label}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{cluster.blurb}</p>

          {/* --- Skills ------------------------------------------------------ */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {cluster.nodeIds.map((id, i) => {
              const node = nodeById.get(id);
              if (!node) return null;
              const isActive = activeSkillId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onPointerEnter={() => onSkillHover(id)}
                  onPointerLeave={() => onSkillHover(null)}
                  onFocus={() => onSkillHover(id)}
                  onBlur={() => onSkillHover(null)}
                  onClick={() => onSkillPin(isActive ? null : id)}
                  className="rounded-lg"
                  aria-label={`${node.name} — ${node.degree} link${
                    node.degree === 1 ? "" : "s"
                  }, ${node.evidence.length} evidenced ${
                    node.evidence.length === 1 ? "engagement" : "engagements"
                  }`}
                >
                  <TechChip index={i}>{node.name}</TechChip>
                </button>
              );
            })}
          </div>

          {/* --- Cross-domain reach ------------------------------------------ */}
          <div className="mt-auto pt-5">
            <div className="label-mono text-[10px]">Bridges to</div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
              {bridgeLabels.length > 0
                ? bridgeLabels.join(" · ")
                : "No cross-domain links recorded."}
            </p>

            <button
              type="button"
              onClick={() => onCategorySelect(selected ? null : cluster.id)}
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-violet-700 transition-colors hover:text-violet-900"
            >
              {selected ? "Reset view" : "Focus cluster"}
              <motion.span
                aria-hidden
                animate={{ x: active ? 3 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
              >
                →
              </motion.span>
            </button>
          </div>

          {/* A resting-state density read: one dot per skill, sized by links.
              Same encoding as the graph, so the two surfaces agree. */}
          <div aria-hidden className="mt-5 flex items-end gap-1.5">
            {cluster.nodeIds.map((id) => {
              const node = nodeById.get(id);
              if (!node) return null;
              const size = nodeRadius(node.degree) * 1.1;
              return (
                <span
                  key={id}
                  className="rounded-full transition-colors duration-300"
                  style={{
                    width: size,
                    height: size,
                    background: active
                      ? "var(--color-series-1)"
                      : "var(--color-ord-2)",
                  }}
                />
              );
            })}
          </div>
        </GlassCard>
      </div>
    </TiltCard>
  );
}
