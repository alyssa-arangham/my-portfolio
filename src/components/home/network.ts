/**
 * The hero network's topology — a 5·8·8·3 feed-forward graph.
 *
 * Lives in its own module because two very different renderers consume it: the
 * WebGL scene and the SVG fallback. Sharing the generator is what makes the
 * boot-up crossfade land — both draw the *same* graph, so the SVG appears to
 * become the 3D one rather than being replaced by it.
 *
 * Everything here is deterministic (seeded, never `Math.random`) so the two
 * renderers agree and so React strict-mode double-invocation is a no-op.
 */

export const LAYER_SIZES = [5, 8, 8, 3] as const;

export const LAYER_LABELS = ["INPUT", "HIDDEN", "HIDDEN", "OUTPUT"] as const;

/**
 * Ordinal violet ramp — depth reads as darkness, input → output.
 * These are the `--color-ord-*` tokens; the scene is a chart, so it uses
 * chart colors.
 */
export const LAYER_COLORS = ["#a77bee", "#8b5cf6", "#6d28d9", "#4c1d95"] as const;

export type NetworkNode = {
  id: number;
  layer: number;
  /** −1 (input) … 1 (output) along the network's depth. */
  u: number;
  /** −1 … 1 vertically, at constant spacing so small layers read as a funnel. */
  v: number;
  /** −1 … 1 depth jitter, so the graph has volume when rotated. */
  w: number;
  /** Radians — desynchronises the idle drift and breathing. */
  phase: number;
};

export type NetworkEdge = {
  id: number;
  from: number;
  to: number;
  /** Which inter-layer gap this edge spans (0-indexed). */
  gap: number;
  /** −1 … 1 timing offset, so the pulse front is a wave, not a ruler. */
  jitter: number;
};

/** Mulberry32 — small, fast, and stable across renders. */
function seeded(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const WIDEST = Math.max(...LAYER_SIZES);

export function buildNetwork(): {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
} {
  const nodes: NetworkNode[] = [];
  const layerOffsets: number[] = [];

  LAYER_SIZES.forEach((count, layer) => {
    layerOffsets.push(nodes.length);
    for (let i = 0; i < count; i++) {
      const id = nodes.length;
      nodes.push({
        id,
        layer,
        u: (layer / (LAYER_SIZES.length - 1)) * 2 - 1,
        /* Constant vertical pitch, centred — the 3-node output layer is short,
           not stretched, which is what makes the funnel legible. */
        v: ((i - (count - 1) / 2) * 2) / (WIDEST - 1),
        w: seeded(id * 7 + 13) * 2 - 1,
        phase: seeded(id * 31 + 5) * Math.PI * 2,
      });
    }
  });

  const edges: NetworkEdge[] = [];
  for (let gap = 0; gap < LAYER_SIZES.length - 1; gap++) {
    const from = layerOffsets[gap];
    const to = layerOffsets[gap + 1];
    for (let a = 0; a < LAYER_SIZES[gap]; a++) {
      for (let b = 0; b < LAYER_SIZES[gap + 1]; b++) {
        const id = edges.length;
        edges.push({
          id,
          from: from + a,
          to: to + b,
          gap,
          jitter: seeded(id * 17 + 101) * 2 - 1,
        });
      }
    }
  }

  return { nodes, edges };
}
