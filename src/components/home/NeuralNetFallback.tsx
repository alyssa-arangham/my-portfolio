import {
  LAYER_COLORS,
  buildNetwork,
  type NetworkEdge,
  type NetworkNode,
} from "./network";

/**
 * The non-WebGL rendering of the hero graph.
 *
 * Three jobs, one component:
 *   1. first paint, before the R3F bundle has downloaded,
 *   2. the `next/dynamic` loading state,
 *   3. the permanent visual under `prefers-reduced-motion`.
 *
 * It is pure SVG with no JS: the only motion is `animate-dash-flow`, which
 * globals.css already switches off under reduced motion — so case (3) is
 * genuinely still, without this component needing to know about it.
 */

const VIEW_W = 640;
const VIEW_H = 420;

/* Tuned so the SVG and the WebGL scene occupy near-identical screen space —
   the crossfade between them has to read as one object gaining depth. */
function projectX(node: NetworkNode) {
  return VIEW_W / 2 + node.u * 240;
}
function projectY(node: NetworkNode) {
  return VIEW_H / 2 + node.v * 150;
}

export default function NeuralNetFallback({
  className = "",
}: {
  className?: string;
}) {
  const { nodes, edges } = buildNetwork();

  /* Only a sparse subset carries flowing dashes. All 128 edges animating at
     once would be both expensive and visually noisy. */
  const flowing = edges.filter((e: NetworkEdge) => e.id % 5 === 0);

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={`h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      focusable="false"
    >
      <defs>
        {LAYER_COLORS.map((color, i) => (
          <radialGradient key={i} id={`nn-halo-${i}`}>
            <stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <stop offset="55%" stopColor={color} stopOpacity="0.16" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      <g>
        {edges.map((edge) => {
          const a = nodes[edge.from];
          const b = nodes[edge.to];
          return (
            <line
              key={edge.id}
              x1={projectX(a)}
              y1={projectY(a)}
              x2={projectX(b)}
              y2={projectY(b)}
              stroke={LAYER_COLORS[a.layer]}
              strokeOpacity={0.16}
              strokeWidth={1}
            />
          );
        })}
      </g>

      <g className="animate-dash-flow">
        {flowing.map((edge) => {
          const a = nodes[edge.from];
          const b = nodes[edge.to];
          return (
            <line
              key={edge.id}
              x1={projectX(a)}
              y1={projectY(a)}
              x2={projectX(b)}
              y2={projectY(b)}
              stroke={LAYER_COLORS[b.layer]}
              strokeOpacity={0.5}
              strokeWidth={1.6}
              strokeDasharray="3 14"
              strokeLinecap="round"
            />
          );
        })}
      </g>

      <g>
        {nodes.map((node) => {
          const x = projectX(node);
          const y = projectY(node);
          return (
            <g key={node.id}>
              <circle
                cx={x}
                cy={y}
                r={17}
                fill={`url(#nn-halo-${node.layer})`}
              />
              <circle cx={x} cy={y} r={5.5} fill={LAYER_COLORS[node.layer]} />
              <circle cx={x} cy={y} r={2} fill="#ffffff" fillOpacity={0.75} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
