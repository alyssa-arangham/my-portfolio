"use client";

import { useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";
import {
  DEGREE_BANDS,
  VIEW_H,
  VIEW_W,
  clusters,
  degreeBand,
  edges,
  nodeById,
  nodeRadius,
  nodes,
  type GraphNode,
} from "./skillGraph";

/**
 * The constellation.
 *
 * Two rendering paths, on purpose:
 *
 *  - **React owns structure and colour.** Emphasis is ordinary state, so a
 *    hover re-renders 45 circles with new fills — cheap and declarative.
 *  - **A rAF loop owns position.** Drift and the focus transition write
 *    `transform` / `x1…y2` straight onto the DOM. No frame costs a render, and
 *    because the position props in JSX never change value, React never
 *    clobbers what the loop wrote.
 *
 * Colour is the emphasis form, not eight hues: at rest a node's fill encodes
 * its connection count on the ordinal violet ramp; the moment anything is
 * active the active set goes series-1 violet and everything else recedes to
 * muted gray. See the encoding note in `skillGraph.ts` for why.
 */

type Props = {
  /** Category under emphasis — a hovered card, a hovered chip, or the selection. */
  activeCategory: string | null;
  /** Category that owns the focus *layout* (set by an explicit click). */
  selectedCategory: string | null;
  /** Whichever skill drives emphasis — the hover if there is one, else the pin. */
  activeSkillId: string | null;
  /** Hover only. The tooltip follows this, so a pinned node isn't stuck with a
   *  floating chip on top of the label it already has. */
  hoveredSkillId: string | null;
  pinnedSkillId: string | null;
  onSkillHover: (id: string | null) => void;
  onSkillPin: (id: string | null) => void;
  onCategorySelect: (id: string | null) => void;
  className?: string;
};

/** How far a non-focused cluster contracts toward its own centre, 0–1. */
const CONTRACT = 0.34;

const MARK_TRANSITION = "fill 300ms linear, opacity 300ms linear";
const EDGE_TRANSITION =
  "stroke 300ms linear, stroke-width 300ms linear, opacity 300ms linear";

export default function SkillConstellation({
  activeCategory,
  selectedCategory,
  activeSkillId,
  hoveredSkillId,
  pinnedSkillId,
  onSkillHover,
  onSkillPin,
  onCategorySelect,
  className = "",
}: Props) {
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const nodeEls = useRef<(SVGGElement | null)[]>([]);
  const edgeEls = useRef<(SVGLineElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement>(null);

  /* Live positions live outside React, so a frame costs zero renders. */
  const posRef = useRef<{ x: number; y: number }[] | null>(null);
  if (!posRef.current) posRef.current = nodes.map((n) => ({ x: n.x, y: n.y }));
  const drawRef = useRef<{ x: number; y: number }[] | null>(null);
  if (!drawRef.current) drawRef.current = nodes.map((n) => ({ x: n.x, y: n.y }));

  const indexOf = useMemo(
    () => new Map(nodes.map((n, i) => [n.id, i] as const)),
    []
  );

  /* Lets the loop read the hover without being restarted by it. */
  const hoveredIdRef = useRef<string | null>(hoveredSkillId);
  useEffect(() => {
    hoveredIdRef.current = hoveredSkillId;
  }, [hoveredSkillId]);

  /* --- Emphasis sets ----------------------------------------------------- */

  const emphasis = useMemo(() => {
    /* A focused cluster has been spread across the canvas, so it always has
       room for its labels — keep them regardless of what else is active. */
    const focusLabels = selectedCategory
      ? nodes.filter((n) => n.categoryId === selectedCategory).map((n) => n.id)
      : [];

    if (activeSkillId) {
      const node = nodeById.get(activeSkillId);
      const nodeSet = new Set<string>([activeSkillId, ...(node?.neighbors ?? [])]);
      const edgeSet = new Set(
        edges
          .filter((e) => e.source === activeSkillId || e.target === activeSkillId)
          .map((e) => e.id)
      );
      return {
        mode: "node" as const,
        nodeSet,
        edgeSet,
        labelSet: new Set<string>([...nodeSet, ...focusLabels]),
      };
    }

    if (activeCategory) {
      const nodeSet = new Set(
        nodes.filter((n) => n.categoryId === activeCategory).map((n) => n.id)
      );
      /* An edge stays lit if it *touches* the category — that is what exposes
         the bridges out of the cluster, which is the point of the graph. */
      const edgeSet = new Set(
        edges
          .filter((e) => nodeSet.has(e.source) || nodeSet.has(e.target))
          .map((e) => e.id)
      );
      /* Labels only once a click has actually spread the cluster out; at
         cluster scale 9 labels collide into noise. */
      const labelSet =
        selectedCategory === activeCategory ? nodeSet : new Set<string>();
      return { mode: "category" as const, nodeSet, edgeSet, labelSet };
    }

    return {
      mode: "rest" as const,
      nodeSet: null,
      edgeSet: null,
      labelSet: new Set<string>(focusLabels),
    };
  }, [activeSkillId, activeCategory, selectedCategory]);

  /* --- Position loop ----------------------------------------------------- */

  useEffect(() => {
    const pos = posRef.current;
    const draw = drawRef.current;
    if (!pos || !draw) return;

    /** Where a node wants to be, given the current focus. */
    const targetFor = (i: number) => {
      const n = nodes[i];
      if (!selectedCategory) return { x: n.x, y: n.y };
      if (n.categoryId === selectedCategory) return { x: n.fx, y: n.fy };
      return {
        x: n.cx + (n.x - n.cx) * CONTRACT,
        y: n.cy + (n.y - n.cy) * CONTRACT,
      };
    };

    const paint = () => {
      for (let i = 0; i < nodes.length; i += 1) {
        nodeEls.current[i]?.setAttribute(
          "transform",
          `translate(${draw[i].x.toFixed(2)} ${draw[i].y.toFixed(2)})`
        );
      }
      for (let i = 0; i < edges.length; i += 1) {
        const el = edgeEls.current[i];
        if (!el) continue;
        const a = draw[edges[i].sourceIndex];
        const b = draw[edges[i].targetIndex];
        el.setAttribute("x1", a.x.toFixed(2));
        el.setAttribute("y1", a.y.toFixed(2));
        el.setAttribute("x2", b.x.toFixed(2));
        el.setAttribute("y2", b.y.toFixed(2));
      }
    };

    /* Reduced motion: no drift, no interpolation — snap to the layout and stop. */
    if (reduced) {
      for (let i = 0; i < nodes.length; i += 1) {
        const t = targetFor(i);
        pos[i].x = t.x;
        pos[i].y = t.y;
        draw[i].x = t.x;
        draw[i].y = t.y;
      }
      paint();
      return;
    }

    let raf = 0;
    let running = true;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!running) return;
      elapsed += dt;

      /* Critically damped approach: frame-rate independent, never overshoots. */
      const k = 1 - Math.exp(-dt * 4.2);

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const t = targetFor(i);
        pos[i].x += (t.x - pos[i].x) * k;
        pos[i].y += (t.y - pos[i].y) * k;

        /* Two incommensurate frequencies, so the path reads as a slow drift
           rather than an obvious circle. */
        draw[i].x =
          pos[i].x + Math.sin(elapsed * n.driftSpeed + n.driftPhase) * n.driftAmp;
        draw[i].y =
          pos[i].y +
          Math.cos(elapsed * n.driftSpeed * 0.82 + n.driftPhase * 1.7) *
            n.driftAmp *
            0.8;
      }

      paint();

      /* Keep the tooltip glued to its (drifting) node. */
      const hoveredId = hoveredIdRef.current;
      const tip = tipRef.current;
      if (tip && hoveredId) {
        const i = indexOf.get(hoveredId);
        if (i !== undefined) {
          tip.style.left = `${(draw[i].x / VIEW_W) * 100}%`;
          tip.style.top = `${(draw[i].y / VIEW_H) * 100}%`;
        }
      }
    };

    raf = requestAnimationFrame(frame);

    /* Idle whenever it cannot be seen — including when CSS hides it on phones,
       where `display: none` means the observer simply never intersects. */
    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting && !document.hidden;
        last = performance.now();
      },
      { threshold: 0 }
    );
    if (rootRef.current) io.observe(rootRef.current);

    const onVisibility = () => {
      running = !document.hidden;
      last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, selectedCategory, indexOf]);

  /* --- Tooltip anchoring --------------------------------------------------
     Remembering the last focused node keeps the exit animation from snapping
     to the origin the instant the pointer leaves. */
  const hovered = hoveredSkillId ? nodeById.get(hoveredSkillId) : undefined;
  const lastHovered = useRef<GraphNode | undefined>(undefined);
  if (hovered) lastHovered.current = hovered;
  const tipAnchor = hovered ?? lastHovered.current;

  const focusedCluster = selectedCategory
    ? clusters.find((c) => c.id === selectedCategory)
    : undefined;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <div
        className="relative w-full"
        style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-full w-full overflow-visible"
          aria-hidden
        >
          {/* Click-away target. */}
          <rect
            x={0}
            y={0}
            width={VIEW_W}
            height={VIEW_H}
            fill="transparent"
            onClick={() => {
              onSkillPin(null);
              onCategorySelect(null);
            }}
          />

          {/* --- Cluster wells: a faint disc so the eight groups read as
                  groups before anything is hovered. ---------------------- */}
          <g>
            {clusters.map((cluster) => {
              const on = activeCategory === cluster.id;
              const dim = activeCategory !== null && !on;
              const scale =
                selectedCategory === cluster.id
                  ? 0
                  : selectedCategory
                    ? CONTRACT + 0.12
                    : 1;
              return (
                <circle
                  key={cluster.id}
                  cx={cluster.cx}
                  cy={cluster.cy}
                  r={cluster.r + 22}
                  fill="var(--color-violet-500)"
                  opacity={on ? 0.08 : dim ? 0.015 : 0.035}
                  style={{
                    transformBox: "view-box",
                    transformOrigin: `${cluster.cx}px ${cluster.cy}px`,
                    transform: `scale(${scale})`,
                    transition:
                      "transform 900ms var(--ease-out-expo), opacity 400ms linear",
                  }}
                />
              );
            })}
          </g>

          {/* --- Edges ------------------------------------------------------ */}
          <g strokeLinecap="round">
            {edges.map((edge, i) => {
              const hot = emphasis.edgeSet?.has(edge.id) ?? false;
              const dim = emphasis.edgeSet !== null && !hot;
              return (
                <line
                  key={edge.id}
                  ref={(el) => {
                    edgeEls.current[i] = el;
                  }}
                  x1={nodes[edge.sourceIndex].x}
                  y1={nodes[edge.sourceIndex].y}
                  x2={nodes[edge.targetIndex].x}
                  y2={nodes[edge.targetIndex].y}
                  stroke={
                    hot
                      ? "var(--color-series-1)"
                      : dim
                        ? "var(--color-muted-mark)"
                        : "var(--color-axis)"
                  }
                  strokeWidth={hot ? 1.8 : 1}
                  opacity={hot ? 0.9 : dim ? 0.14 : 0.7}
                  style={{ transition: EDGE_TRANSITION }}
                />
              );
            })}
          </g>

          {/* --- Cluster labels: category identity lives here and in position,
                  never in a hue. ---------------------------------------- */}
          <g>
            {clusters.map((cluster) => {
              const on = activeCategory === cluster.id;
              const hidden = selectedCategory === cluster.id;
              const dim = activeCategory !== null && !on;
              return (
                <g
                  key={`label-${cluster.id}`}
                  className="cursor-pointer transition-opacity duration-300"
                  opacity={hidden ? 0 : dim ? 0.4 : 1}
                  style={{ pointerEvents: hidden ? "none" : "auto" }}
                  data-cursor="view"
                  data-cursor-label={
                    selectedCategory === cluster.id ? "Reset" : "Focus cluster"
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    onCategorySelect(
                      selectedCategory === cluster.id ? null : cluster.id
                    );
                  }}
                >
                  <text
                    x={cluster.labelX}
                    y={cluster.labelY}
                    textAnchor="middle"
                    className="font-mono uppercase"
                    style={{ fontSize: 12.5, letterSpacing: "0.16em" }}
                    fill={on ? "var(--color-ink)" : "var(--color-ink-3)"}
                    stroke="var(--color-canvas)"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {cluster.label}
                  </text>
                  <text
                    x={cluster.labelX}
                    y={cluster.labelY + 16}
                    textAnchor="middle"
                    className="font-mono"
                    style={{ fontSize: 10.5, letterSpacing: "0.1em" }}
                    fill="var(--color-ink-4)"
                    stroke="var(--color-canvas)"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {cluster.count} skills
                  </text>
                </g>
              );
            })}
          </g>

          {/* --- Nodes ------------------------------------------------------ */}
          <g>
            {nodes.map((node, i) => {
              const on = emphasis.nodeSet?.has(node.id) ?? false;
              const dim = emphasis.nodeSet !== null && !on;
              /* Hover and pin are tracked apart so the ring can say which one
                 it is: solid under the pointer, dashed when it is only held. */
              const isHover = node.id === hoveredSkillId;
              const isPinned = node.id === pinnedSkillId;
              const r = nodeRadius(node.degree);
              const showLabel = emphasis.labelSet.has(node.id);

              return (
                <g
                  key={node.id}
                  ref={(el) => {
                    nodeEls.current[i] = el;
                  }}
                  transform={`translate(${node.x} ${node.y})`}
                >
                  {/* Bloom behind the active set. */}
                  <circle
                    r={r + 13}
                    fill="var(--color-neon)"
                    className="transition-opacity duration-300"
                    opacity={isHover ? 0.24 : on ? 0.1 : 0}
                  />

                  {/* Target ring: solid while hovered, dashed while pinned. */}
                  <AnimatePresence>
                    {(isHover || isPinned) && (
                      <motion.circle
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.8 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE.outExpo }}
                        r={r + 8}
                        fill="none"
                        stroke="var(--color-series-1)"
                        strokeWidth={1.2}
                        strokeDasharray={isPinned && !isHover ? "3 4" : undefined}
                      />
                    )}
                  </AnimatePresence>

                  {/* The mark. A surface-coloured ring keeps overlaps separable. */}
                  <circle
                    r={r}
                    fill={
                      on
                        ? "var(--color-series-1)"
                        : dim
                          ? "var(--color-muted-mark)"
                          : DEGREE_BANDS[degreeBand(node.degree)].fill
                    }
                    stroke="var(--color-canvas)"
                    strokeWidth={1.6}
                    opacity={dim ? 0.42 : 1}
                    style={{ transition: MARK_TRANSITION }}
                  />

                  {/* Selective direct label — never all 45 at once. */}
                  <text
                    y={r + 15}
                    textAnchor="middle"
                    className="pointer-events-none transition-opacity duration-300"
                    style={{ fontSize: 11.5 }}
                    fill="var(--color-ink-2)"
                    stroke="var(--color-canvas)"
                    strokeWidth={3.5}
                    paintOrder="stroke"
                    opacity={showLabel ? 1 : 0}
                  >
                    {node.name}
                  </text>

                  {/* Hit target, comfortably larger than the mark. */}
                  <circle
                    r={16}
                    fill="transparent"
                    className="cursor-pointer"
                    data-cursor="link"
                    onPointerEnter={() => onSkillHover(node.id)}
                    onPointerLeave={() => onSkillHover(null)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSkillPin(pinnedSkillId === node.id ? null : node.id);
                    }}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* --- Tooltip. The wrapper is positioned by the loop and owns the
                offset transform; only the inner element animates, so framer
                never fights the centring. -------------------------------- */}
        <div
          ref={tipRef}
          className="pointer-events-none absolute z-20"
          style={{
            left: `${((tipAnchor?.x ?? 0) / VIEW_W) * 100}%`,
            top: `${((tipAnchor?.y ?? 0) / VIEW_H) * 100}%`,
            transform: "translate(-50%, calc(-100% - 18px))",
          }}
        >
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.24, ease: EASE.outExpo }}
                className="glass-strong w-max max-w-[15rem] rounded-xl px-3 py-2"
              >
                <div className="font-display text-sm font-semibold leading-tight text-ink">
                  {hovered.name}
                </div>
                <div className="label-mono mt-1 text-[10px]">
                  {hovered.categoryLabel}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* --- Focused-cluster title -------------------------------------- */}
        <AnimatePresence>
          {focusedCluster && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45, ease: EASE.outExpo }}
              className="pointer-events-none absolute left-0 top-0 max-w-[14rem]"
            >
              <div className="label-mono text-violet-500">
                {focusedCluster.index} / FOCUSED
              </div>
              <div className="mt-1 font-display text-xl font-semibold leading-tight text-ink">
                {focusedCluster.label}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
                {focusedCluster.blurb}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- Legend. It always describes the encoding actually on screen: the
              ordinal ramp at rest, the emphasis pair when something is
              active. --------------------------------------------------- */}
      <div className="mt-1 min-h-[28px]">
        <AnimatePresence mode="wait">
          {emphasis.mode === "rest" ? (
            <motion.div
              key="ordinal"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EASE.outExpo }}
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
            >
              <span className="label-mono">Connections</span>
              <div className="flex items-center gap-3">
                {DEGREE_BANDS.map((band) => (
                  <span key={band.label} className="flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: band.fill }}
                    />
                    <span className="font-mono text-[11px] text-ink-3">
                      {band.label}
                    </span>
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="emphasis"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: EASE.outExpo }}
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
            >
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: "var(--color-series-1)" }}
                />
                <span className="font-mono text-[11px] text-ink-2">
                  {emphasis.mode === "node"
                    ? "Skill and its direct links"
                    : "Selected domain"}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: "var(--color-muted-mark)" }}
                />
                <span className="font-mono text-[11px] text-ink-3">
                  Everything else
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
