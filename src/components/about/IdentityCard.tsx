"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/primitives";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { identity } from "@/content/resume";
import { EASE } from "@/lib/motion";
import { currentStanding, initials } from "./aboutContent";

/**
 * There is no photograph on this site, so the portrait slot is filled by a
 * generative mark instead: concentric node rings that counter-rotate around a
 * monogram — a small, deliberately legible stand-in for "this person works on
 * graphs and representations".
 *
 * The geometry is seeded from the name through a deterministic PRNG rather
 * than `Math.random`, so the server and the client render byte-identical SVG
 * and hydration stays quiet.
 */

const SIZE = 240;
const CENTRE = SIZE / 2;
/** Radii of the four node rings, inner → outer. */
const RINGS = [34, 58, 84, 108];
/** Any two nodes closer than this get an edge drawn between them. */
const LINK_DISTANCE = 34;

type AvatarNode = { x: number; y: number; r: number; ring: number };

/** FNV-1a hash seeding a mulberry32 generator. Same seed → same figure. */
function seededRandom(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildFigure(seed: string) {
  const random = seededRandom(seed);
  const nodes: AvatarNode[] = [];

  RINGS.forEach((radius, ringIndex) => {
    /* Outer rings carry more nodes, so density stays even as circumference grows. */
    const count = 5 + ringIndex * 3;
    const offset = random() * Math.PI * 2;

    for (let i = 0; i < count; i += 1) {
      const angle = offset + (i / count) * Math.PI * 2 + (random() - 0.5) * 0.24;
      const jittered = radius + (random() - 0.5) * 7;
      nodes.push({
        x: CENTRE + Math.cos(angle) * jittered,
        y: CENTRE + Math.sin(angle) * jittered,
        r: 1.3 + random() * 2.1,
        ring: ringIndex,
      });
    }
  });

  const edges: { x1: number; y1: number; x2: number; y2: number; strength: number }[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const distance = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (distance > LINK_DISTANCE) continue;
      edges.push({
        x1: nodes[i].x,
        y1: nodes[i].y,
        x2: nodes[j].x,
        y2: nodes[j].y,
        strength: 1 - distance / LINK_DISTANCE,
      });
    }
  }

  /* Three nodes get a slow halo so the figure breathes without a busy loop. */
  const accents = [nodes[3], nodes[14], nodes[27]].filter(Boolean);

  return { nodes, edges, accents };
}

function GenerativeAvatar() {
  const reduced = usePrefersReducedMotion();
  const { nodes, edges, accents } = useMemo(() => buildFigure(identity.name), []);

  /* Explicit transform-box/-origin: SVG rotation about the viewBox centre is
     otherwise browser-dependent, and framer writes the CSS transform. */
  const spinOrigin = {
    transformOrigin: `${CENTRE}px ${CENTRE}px`,
    transformBox: "view-box" as const,
  };

  const spin = (seconds: number, direction: 1 | -1) => ({
    animate: { rotate: reduced ? 0 : 360 * direction },
    transition: {
      duration: reduced ? 0 : seconds,
      repeat: reduced ? 0 : Infinity,
      ease: "linear" as const,
    },
  });

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={`Generative monogram for ${identity.name}`}
      className="h-44 w-44 sm:h-52 sm:w-52"
    >
      <defs>
        <radialGradient id="about-avatar-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--color-neon-bright)" stopOpacity="0.42" />
          <stop offset="70%" stopColor="var(--color-violet-300)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--color-violet-300)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft core bloom behind the monogram. */}
      <circle cx={CENTRE} cy={CENTRE} r={64} fill="url(#about-avatar-core)" />

      {/* Guide rings — dashed, and slowly counter-rotating. */}
      {RINGS.map((radius, index) => (
        <motion.g
          key={`ring-${radius}`}
          style={spinOrigin}
          {...spin(120 + index * 26, index % 2 === 0 ? 1 : -1)}
        >
          <circle
            cx={CENTRE}
            cy={CENTRE}
            r={radius}
            fill="none"
            stroke="var(--color-violet-300)"
            strokeOpacity={0.5}
            strokeWidth={1}
            strokeDasharray={index % 2 === 0 ? "2 8" : "1 6"}
          />
        </motion.g>
      ))}

      {/* The graph itself: edges under nodes, rotating as one body. */}
      <motion.g style={spinOrigin} {...spin(210, 1)}>
        {edges.map((edge, index) => (
          <line
            key={`edge-${index}`}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke="var(--color-violet-500)"
            strokeOpacity={0.1 + edge.strength * 0.22}
            strokeWidth={1}
          />
        ))}

        {nodes.map((node, index) => (
          <circle
            key={`node-${index}`}
            cx={node.x}
            cy={node.y}
            r={node.r}
            fill="var(--color-violet-700)"
            fillOpacity={0.32 + (3 - node.ring) * 0.13}
          />
        ))}

        {accents.map((node, index) => (
          <motion.circle
            key={`accent-${index}`}
            cx={node.x}
            cy={node.y}
            r={node.r + 4}
            fill="none"
            stroke="var(--color-neon)"
            strokeWidth={1.2}
            initial={{ opacity: 0.55, scale: 0.8 }}
            animate={reduced ? { opacity: 0.4, scale: 1 } : { opacity: [0.55, 0, 0.55], scale: [0.8, 1.7, 0.8] }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 4.6, repeat: Infinity, delay: index * 1.5, ease: EASE.inOutQuart }
            }
            style={{ transformOrigin: `${node.x}px ${node.y}px`, transformBox: "view-box" }}
          />
        ))}
      </motion.g>

      {/* A single satellite tracing the third ring — the one moving part you notice. */}
      <motion.g style={spinOrigin} {...spin(26, -1)}>
        <circle cx={CENTRE + RINGS[2]} cy={CENTRE} r={3.4} fill="var(--color-neon)" />
      </motion.g>

      <text
        x={CENTRE}
        y={CENTRE}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-ink font-display"
        fontSize={38}
        fontWeight={600}
        letterSpacing="-0.03em"
      >
        {initials}
      </text>
    </svg>
  );
}

/** The portrait substitute: generative mark, name, role, place, status. */
export default function IdentityCard() {
  const reduced = usePrefersReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.85, ease: EASE.outExpo }}
      className="lg:sticky lg:top-28"
    >
      <GlassCard strong glow className="p-6 text-center sm:p-8">
        <div className="flex flex-col items-center">
          <GenerativeAvatar />

          <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]">
            {identity.name}
          </h2>

          <p className="mt-1.5 text-sm font-medium text-ink-2">{identity.role}</p>
          <p className="mt-1 max-w-[20rem] text-sm leading-relaxed text-ink-3">
            {identity.tagline}
          </p>

          <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-violet-200 to-transparent" />

          <dl className="w-full space-y-4 text-left">
            <div>
              <dt className="label-mono">Based in</dt>
              <dd className="mt-1 text-sm text-ink-2">{identity.location}</dd>
            </div>

            <div>
              <dt className="label-mono">{currentStanding.verb}</dt>
              <dd className="mt-1 flex items-start gap-2.5 text-sm text-ink-2">
                {currentStanding.live && (
                  <span aria-hidden className="relative mt-[7px] flex h-2 w-2 shrink-0">
                    {!reduced && (
                      <motion.span
                        className="absolute inset-0 rounded-full bg-neon"
                        animate={{ scale: [1, 2.4, 2.4], opacity: [0.65, 0, 0] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <span className="relative h-2 w-2 rounded-full bg-violet-600" />
                  </span>
                )}
                <span>
                  <span className="font-medium text-ink">{currentStanding.role}</span> at{" "}
                  <span className="font-medium text-ink">{currentStanding.company}</span>
                  <span className="mt-0.5 block font-mono text-[11px] text-ink-4">
                    {currentStanding.period} · {currentStanding.domain}
                  </span>
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </GlassCard>
    </motion.div>
  );
}
