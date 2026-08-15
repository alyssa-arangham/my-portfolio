/**
 * THE SKILL GRAPH
 * -----------------------------------------------------------------------------
 * Everything here is *derived* from `@/content/resume` — nodes from
 * `skillCategories`, edges from each skill's `links`, and evidence from the
 * stacks recorded on `experience` and `projects`. No facts are added.
 *
 * Two deliberate constraints:
 *
 *  1. **Deterministic.** The layout and every "organic" wobble parameter come
 *     from an FNV-1a hash of the skill's own name, computed once at module
 *     scope. `Math.random()` is never called, so the server and the client
 *     render byte-identical markup and hydration stays clean.
 *
 *  2. **No layout engine.** Clusters sit on an ellipse; skills inside a cluster
 *     use golden-angle (sunflower) packing, which fills a disc evenly at any
 *     count. The drift in the renderer is decoration on top of this, not a
 *     simulation the layout depends on.
 */

import {
  experience,
  projects,
  skillCategories,
  toolingSkills,
} from "@/content/resume";

/* -------------------------------------------------------------------------- */
/*  Canvas geometry (viewBox units)                                           */
/* -------------------------------------------------------------------------- */

export const VIEW_W = 1060;
export const VIEW_H = 760;

const CENTRE_X = VIEW_W / 2;
const CENTRE_Y = VIEW_H / 2;
/** Radii of the ellipse the eight clusters sit on. */
const ORBIT_X = 340;
const ORBIT_Y = 250;
/** ~137.5° — the sunflower angle. Packs n points in a disc with no clumping. */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type EvidenceRef = {
  kind: "role" | "project";
  /** Company or project title. */
  label: string;
  /** Period or year. */
  detail: string;
};

export type GraphNode = {
  id: string;
  name: string;
  categoryId: string;
  categoryLabel: string;
  /** Resting position. */
  x: number;
  y: number;
  /** Position while this node's own category holds focus. */
  fx: number;
  fy: number;
  /** Cluster centre — non-focused clusters contract toward this. */
  cx: number;
  cy: number;
  /** Number of distinct connections inside the graph. */
  degree: number;
  neighbors: string[];
  /** Where in the résumé this skill is actually evidenced. */
  evidence: EvidenceRef[];
  /* Deterministic drift parameters — see the file header. */
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
};

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  sourceIndex: number;
  targetIndex: number;
  /** True when the edge crosses a category boundary — the interesting ones. */
  bridge: boolean;
};

export type Cluster = {
  id: string;
  label: string;
  blurb: string;
  /** Display index, "01"…"08". */
  index: string;
  count: number;
  cx: number;
  cy: number;
  r: number;
  labelX: number;
  labelY: number;
  /** Category ids this cluster shares at least one edge with. */
  bridges: string[];
  nodeIds: string[];
};

/* -------------------------------------------------------------------------- */
/*  Deterministic helpers                                                     */
/* -------------------------------------------------------------------------- */

/** FNV-1a. Cheap, stable across engines, and good enough for jitter seeds. */
function hash32(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Hash → a stable number in [0, 1). */
function unit(input: string): number {
  return (hash32(input) % 100000) / 100000;
}

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalise = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * The résumé names the same technology two ways in a couple of places — a skill
 * node vs. an engagement stack entry. These are synonyms, not new claims.
 */
const SYNONYMS: Record<string, string[]> = {
  "ETL/ELT Pipelines": ["ETL/ELT"],
  "Hugging Face Transformers": ["Hugging Face"],
};

/**
 * Every string a skill can legitimately be referred to by: its own name, the
 * text before any parenthetical, each comma-separated item inside it, plus the
 * synonym table. So "Spark (PySpark)" answers to "spark" and "pyspark", and
 * "GCP (BigQuery, Vertex AI)" answers to the "BigQuery" link target.
 */
function aliasesFor(name: string): string[] {
  const out = new Set<string>([normalise(name)]);

  const parens = name.match(/^([^(]+)\(([^)]*)\)\s*$/);
  if (parens) {
    out.add(normalise(parens[1]));
    for (const part of parens[2].split(",")) {
      if (part.trim()) out.add(normalise(part));
    }
  }

  for (const synonym of SYNONYMS[name] ?? []) out.add(normalise(synonym));

  return [...out];
}

/* -------------------------------------------------------------------------- */
/*  Evidence — cross-referencing the skill against real engagements           */
/* -------------------------------------------------------------------------- */

/** Pre-expanded aliases for every stack entry, so matching stays O(1)-ish. */
const stackAliasCache = new Map<string, string[]>();
function stackAliases(entry: string): string[] {
  let cached = stackAliasCache.get(entry);
  if (!cached) {
    cached = aliasesFor(entry);
    stackAliasCache.set(entry, cached);
  }
  return cached;
}

function evidenceFor(aliases: string[]): EvidenceRef[] {
  const own = new Set(aliases);
  const matches = (stack: string[]) =>
    stack.some((entry) => stackAliases(entry).some((alias) => own.has(alias)));

  const hits: EvidenceRef[] = [];

  for (const job of experience) {
    if (matches(job.stack)) {
      hits.push({ kind: "role", label: job.company, detail: job.period });
    }
  }
  for (const project of projects) {
    if (matches(project.stack)) {
      hits.push({ kind: "project", label: project.title, detail: project.year });
    }
  }

  return hits;
}

/* -------------------------------------------------------------------------- */
/*  Build                                                                     */
/* -------------------------------------------------------------------------- */

type Mutable = GraphNode & { neighborSet: Set<string> };

function build() {
  const total = skillCategories.length;
  const clusters: Cluster[] = [];
  const nodes: Mutable[] = [];

  /* --- Pass 1: clusters on an ellipse, skills packed inside each ---------- */
  skillCategories.forEach((category, ci) => {
    const angle = -Math.PI / 2 + (ci / total) * Math.PI * 2;
    const cx = CENTRE_X + Math.cos(angle) * ORBIT_X;
    const cy = CENTRE_Y + Math.sin(angle) * ORBIT_Y;

    const n = category.skills.length;
    /* Cluster disc grows with population so density stays roughly constant. */
    const clusterR = 30 + n * 4.5;
    /* When a category is focused it spreads across the whole canvas instead. */
    const focusR = 130 + n * 18;
    /* Rotating each sunflower by a per-category seed stops all eight clusters
       from sharing an identical silhouette. */
    const seed = unit(category.id) * Math.PI * 2;

    const nodeIds: string[] = [];

    category.skills.forEach((skill, si) => {
      const t = (si + 0.5) / n;
      const spokeAngle = si * GOLDEN_ANGLE + seed;
      const rest = Math.sqrt(t) * clusterR;
      const focus = Math.sqrt(t) * focusR;

      const id = slug(skill.name);
      nodeIds.push(id);

      nodes.push({
        id,
        name: skill.name,
        categoryId: category.id,
        categoryLabel: category.label,
        x: cx + Math.cos(spokeAngle) * rest,
        y: cy + Math.sin(spokeAngle) * rest,
        fx: CENTRE_X + Math.cos(spokeAngle) * focus,
        fy: CENTRE_Y + Math.sin(spokeAngle) * focus,
        cx,
        cy,
        degree: 0,
        neighbors: [],
        neighborSet: new Set<string>(),
        evidence: evidenceFor(aliasesFor(skill.name)),
        driftPhase: unit(`${skill.name}~phase`) * Math.PI * 2,
        driftSpeed: 0.22 + unit(`${skill.name}~speed`) * 0.3,
        driftAmp: 3.4 + unit(`${skill.name}~amp`) * 4.2,
      });
    });

    /* Label sits outside the disc, above or below depending on hemisphere. */
    const below = Math.sin(angle) >= -0.05;
    clusters.push({
      id: category.id,
      label: category.label,
      blurb: category.blurb,
      index: String(ci + 1).padStart(2, "0"),
      count: n,
      cx,
      cy,
      r: clusterR,
      labelX: cx,
      labelY: below ? cy + clusterR + 28 : cy - clusterR - 16,
      bridges: [],
      nodeIds,
    });
  });

  /* --- Alias lookup: any link target string → a node id ------------------- */
  const byAlias = new Map<string, string>();
  for (const node of nodes) {
    for (const alias of aliasesFor(node.name)) {
      if (!byAlias.has(alias)) byAlias.set(alias, node.id);
    }
  }
  const indexById = new Map(nodes.map((node, i) => [node.id, i] as const));

  /* --- Pass 2: edges, deduplicated as undirected pairs -------------------- */
  const edges: GraphEdge[] = [];
  const seen = new Set<string>();
  /** Link targets that live in the tooling strip rather than the graph. */
  const toolingBridges: { from: string; to: string }[] = [];
  const toolingByAlias = new Map<string, string>();
  for (const tool of toolingSkills.skills) {
    for (const alias of aliasesFor(tool)) toolingByAlias.set(alias, tool);
  }

  skillCategories.forEach((category) => {
    category.skills.forEach((skill) => {
      const sourceId = slug(skill.name);
      for (const rawTarget of skill.links ?? []) {
        const alias = normalise(rawTarget);
        const targetId = byAlias.get(alias);

        if (!targetId) {
          /* Not in the eight domains — check the tooling strip before dropping. */
          const tool = toolingByAlias.get(alias);
          if (tool) toolingBridges.push({ from: skill.name, to: tool });
          continue;
        }
        if (targetId === sourceId) continue;

        const key = [sourceId, targetId].sort().join("::");
        if (seen.has(key)) continue;
        seen.add(key);

        const si = indexById.get(sourceId);
        const ti = indexById.get(targetId);
        if (si === undefined || ti === undefined) continue;

        nodes[si].neighborSet.add(targetId);
        nodes[ti].neighborSet.add(sourceId);

        edges.push({
          id: key,
          source: sourceId,
          target: targetId,
          sourceIndex: si,
          targetIndex: ti,
          bridge: nodes[si].categoryId !== nodes[ti].categoryId,
        });
      }
    });
  });

  /* --- Pass 3: degree, neighbours, cluster bridge lists ------------------- */
  const byId = new Map(nodes.map((node) => [node.id, node] as const));
  for (const node of nodes) {
    node.neighbors = [...node.neighborSet];
    node.degree = node.neighbors.length;
  }

  const bridgeSets = new Map<string, Set<string>>(
    clusters.map((cluster) => [cluster.id, new Set<string>()] as const)
  );
  for (const edge of edges) {
    if (!edge.bridge) continue;
    const a = nodes[edge.sourceIndex];
    const b = nodes[edge.targetIndex];
    bridgeSets.get(a.categoryId)?.add(b.categoryId);
    bridgeSets.get(b.categoryId)?.add(a.categoryId);
  }
  for (const cluster of clusters) {
    cluster.bridges = [...(bridgeSets.get(cluster.id) ?? [])];
  }

  return { clusters, nodes: nodes as GraphNode[], edges, byId, toolingBridges };
}

const graph = build();

export const clusters: Cluster[] = graph.clusters;
export const nodes: GraphNode[] = graph.nodes;
export const edges: GraphEdge[] = graph.edges;
export const nodeById: ReadonlyMap<string, GraphNode> = graph.byId;
export const toolingBridges = graph.toolingBridges;

export const edgeCount = edges.length;
export const bridgeCount = edges.filter((edge) => edge.bridge).length;
export const clusterById: ReadonlyMap<string, Cluster> = new Map(
  clusters.map((cluster) => [cluster.id, cluster] as const)
);

/** The graph's hubs. Ties break on name so the order never shifts. */
export const mostConnected: GraphNode[] = [...nodes]
  .sort((a, b) => b.degree - a.degree || a.name.localeCompare(b.name))
  .slice(0, 6);

export const maxDegree = mostConnected[0]?.degree ?? 1;

/* -------------------------------------------------------------------------- */
/*  Encoding                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * At rest a node's fill encodes ONE thing — how many connections it has — on
 * the validated ordinal violet ramp. Category identity is deliberately NOT a
 * hue: a network is an all-pairs form, which tops out at three separable
 * categorical colors, and there are eight categories. Identity is carried by
 * cluster position, labels, and selection instead; the moment a category or a
 * node is active the whole graph switches to the emphasis form (one violet,
 * everything else gray).
 */
export const DEGREE_BANDS = [
  { label: "0–1", fill: "var(--color-ord-2)" },
  { label: "2", fill: "var(--color-ord-3)" },
  { label: "3", fill: "var(--color-ord-4)" },
  { label: "4+", fill: "var(--color-ord-5)" },
] as const;

export function degreeBand(degree: number): number {
  if (degree <= 1) return 0;
  if (degree === 2) return 1;
  if (degree === 3) return 2;
  return 3;
}

/** Marker radius, in viewBox units. Never below the 8px-diameter floor. */
export function nodeRadius(degree: number): number {
  return 5 + Math.min(degree, 6) * 0.78;
}
