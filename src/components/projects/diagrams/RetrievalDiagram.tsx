"use client";

import { useId } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import DiagramFrame, { TOKEN, svgId } from "./DiagramFrame";

/**
 * Hybrid-retrieval pipeline for the Regulatory RAG assistant.
 *
 * A query fans out into a lexical (BM25) and a dense (embedding) branch, the
 * two candidate sets fuse into a cross-encoder reranker, the reranked context
 * conditions the LLM — and the answer's citation traces back to the exact span
 * it came from. That back-edge is the whole point of the project, so it gets
 * its own colour and its own token.
 *
 * Motion is SMIL rather than JS: the browser animates it off the main thread,
 * it costs nothing when scrolled away, and it is trivially removable under
 * `prefers-reduced-motion` (we simply do not render the animate elements).
 */

const VW = 640;
const VH = 448;
/** One full trip: query in, answer out, citation home. */
const CYCLE = 6.4;

type Box = { x: number; y: number; w: number; h: number };

const QUERY: Box = { x: 14, y: 168, w: 84, h: 46 };
const BM25: Box = { x: 136, y: 78, w: 134, h: 46 };
const DENSE: Box = { x: 136, y: 258, w: 134, h: 46 };
const RERANK: Box = { x: 316, y: 168, w: 134, h: 46 };
const LLM: Box = { x: 496, y: 168, w: 120, h: 46 };
const ANSWER: Box = { x: 496, y: 250, w: 120, h: 46 };
const DOC: Box = { x: 14, y: 316, w: 96, h: 86 };

/* Edge geometry — declared once so tokens and strokes cannot drift apart. */
const EDGES = {
  toBm25: "M 98 191 C 118 191 118 101 136 101",
  toDense: "M 98 191 C 118 191 118 281 136 281",
  bm25ToRerank: "M 270 101 C 292 101 296 191 316 191",
  denseToRerank: "M 270 281 C 292 281 296 191 316 191",
  rerankToLlm: "M 450 191 L 496 191",
  llmToAnswer: "M 556 214 L 556 250",
  /* Routed into the document's right edge, level with the cited span. Coming
     in from below would land the arrowhead on the box's own caption. */
  citation:
    "M 556 296 C 556 352 566 424 466 424 L 180 424 C 144 424 128 410 128 386 L 128 372 Q 128 361 114 361",
} as const;

export default function RetrievalDiagram() {
  const reduced = usePrefersReducedMotion();
  const uid = svgId(useId());
  const arrow = `${uid}-arrow`;
  const citeArrow = `${uid}-cite-arrow`;

  return (
    <DiagramFrame
      title="Figure — hybrid retrieval with span-level citation"
      note="Schematic"
      minWidth={540}
      legend={[
        { label: "Query flow", color: TOKEN.series1, shape: "dot" },
        { label: "Citation trace", color: TOKEN.series2, shape: "dashed" },
      ]}
      description="A question fans out into a lexical BM25 branch and a dense-embedding branch. The fused candidate set is reranked by a cross-encoder before it ever reaches the language model, and the answer carries a pointer back to the source span that supports it."
      footnote="Retrieval runs over an index of 20K+ RBI and SEBI circulars."
    >
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="h-auto w-full"
        role="img"
        aria-label="Pipeline diagram: a query splits into BM25 lexical retrieval and dense embedding retrieval, both feed a cross-encoder reranker, which feeds a language model that produces an answer, and a citation arrow traces from the answer back to the source circular."
      >
        <title>Hybrid retrieval pipeline with span-level citation</title>

        <defs>
          <marker
            id={arrow}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={TOKEN.axis} />
          </marker>
          <marker
            id={citeArrow}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={TOKEN.series2} />
          </marker>
        </defs>

        {/* ---- Edges sit under the nodes so joins are hidden ------------- */}
        <g fill="none" strokeWidth={2} stroke={TOKEN.axis} strokeLinecap="round">
          <path d={EDGES.toBm25} markerEnd={`url(#${arrow})`} />
          <path d={EDGES.toDense} markerEnd={`url(#${arrow})`} />
          <path d={EDGES.bm25ToRerank} markerEnd={`url(#${arrow})`} />
          <path d={EDGES.denseToRerank} markerEnd={`url(#${arrow})`} />
          <path d={EDGES.rerankToLlm} markerEnd={`url(#${arrow})`} />
          <path d={EDGES.llmToAnswer} markerEnd={`url(#${arrow})`} />
        </g>

        {/* The citation is a different *kind* of edge, so it looks different. */}
        <path
          d={EDGES.citation}
          fill="none"
          stroke={TOKEN.series2}
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="5 7"
          markerEnd={`url(#${citeArrow})`}
          className={reduced ? undefined : "animate-dash-flow"}
        />

        {/* ---- Nodes ----------------------------------------------------- */}
        <Node box={QUERY} label="Query" sub="user question" />
        <Node box={BM25} label="BM25" sub="lexical · sparse" />
        <Node box={DENSE} label="Dense retrieval" sub="FAISS · embeddings" />
        <Node box={RERANK} label="Cross-encoder" sub="rerank top-k" />
        <Node box={LLM} label="Llama-3 · vLLM" sub="paged attention" />
        <Node box={ANSWER} label="Answer" sub="streamed" accent />

        <SourceDoc box={DOC} />

        {/* ---- Annotations ----------------------------------------------- */}
        <text
          x={293}
          y={158}
          textAnchor="middle"
          fontSize={11}
          fontFamily="var(--font-mono)"
          fill={TOKEN.ink3}
        >
          hybrid fusion
        </text>
        <text
          x={203}
          y={330}
          textAnchor="middle"
          fontSize={11}
          fontFamily="var(--font-mono)"
          fill={TOKEN.ink3}
        >
          20K+ circulars indexed
        </text>
        <text
          x={300}
          y={444}
          textAnchor="middle"
          fontSize={11}
          fontFamily="var(--font-mono)"
          fill={TOKEN.series2}
        >
          span-level citation
        </text>

        {/* ---- Animated tokens ------------------------------------------- */}
        {!reduced && (
          <g>
            <FlowToken d={EDGES.toBm25} from={0.02} to={0.16} />
            <FlowToken d={EDGES.toDense} from={0.02} to={0.16} />
            <FlowToken d={EDGES.bm25ToRerank} from={0.18} to={0.32} />
            <FlowToken d={EDGES.denseToRerank} from={0.18} to={0.32} />
            <FlowToken d={EDGES.rerankToLlm} from={0.36} to={0.48} />
            <FlowToken d={EDGES.llmToAnswer} from={0.5} to={0.58} />
            <FlowToken
              d={EDGES.citation}
              from={0.64}
              to={0.94}
              color={TOKEN.series2}
            />
          </g>
        )}

        {/* Node activation pulses, phase-locked to the token arrivals. */}
        {!reduced && (
          <g fill="none" strokeWidth={2}>
            <Pulse box={QUERY} at={0.03} />
            <Pulse box={BM25} at={0.17} />
            <Pulse box={DENSE} at={0.17} />
            <Pulse box={RERANK} at={0.33} />
            <Pulse box={LLM} at={0.49} />
            <Pulse box={ANSWER} at={0.59} />
            <Pulse box={DOC} at={0.95} color={TOKEN.series2} />
          </g>
        )}
      </svg>
    </DiagramFrame>
  );
}

/* -------------------------------------------------------------------------- */

function Node({
  box,
  label,
  sub,
  accent = false,
}: {
  box: Box;
  label: string;
  sub?: string;
  accent?: boolean;
}) {
  const cx = box.x + box.w / 2;
  return (
    <g>
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx={11}
        fill={accent ? "var(--color-violet-50)" : TOKEN.surface}
        stroke={accent ? "var(--color-violet-300)" : TOKEN.axis}
        strokeWidth={1.5}
      />
      <text
        x={cx}
        y={sub ? box.y + 21 : box.y + box.h / 2 + 4}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={600}
        fontFamily="var(--font-display)"
        fill={TOKEN.ink}
      >
        {label}
      </text>
      {sub && (
        <text
          x={cx}
          y={box.y + 36}
          textAnchor="middle"
          fontSize={10}
          fontFamily="var(--font-mono)"
          fill={TOKEN.ink3}
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** The retrieved source, with the cited span picked out of the surrounding text. */
function SourceDoc({ box }: { box: Box }) {
  const lines = [10, 6, 8, 5];
  return (
    <g>
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx={9}
        fill={TOKEN.surface}
        stroke={TOKEN.axis}
        strokeWidth={1.5}
      />
      <text
        x={box.x + 10}
        y={box.y + 18}
        fontSize={10}
        fontFamily="var(--font-mono)"
        fill={TOKEN.ink3}
      >
        SOURCE
      </text>
      {lines.map((len, i) => {
        const cited = i === 1;
        return (
          <rect
            key={i}
            x={box.x + 10}
            y={box.y + 28 + i * 13}
            width={(box.w - 20) * (len / 10)}
            height={cited ? 8 : 5}
            rx={2.5}
            fill={cited ? TOKEN.series2 : TOKEN.grid}
            opacity={cited ? 0.85 : 1}
          />
        );
      })}
      <text
        x={box.x + box.w / 2}
        y={box.y + box.h + 14}
        textAnchor="middle"
        fontSize={10}
        fontFamily="var(--font-mono)"
        fill={TOKEN.ink3}
      >
        RBI / SEBI circular
      </text>
    </g>
  );
}

/**
 * A token that traverses one edge during its slice of the shared cycle, then
 * parks invisibly. Keeping every token on the same `dur` is what makes the
 * separate edges read as one continuous journey.
 */
function FlowToken({
  d,
  from,
  to,
  color = TOKEN.series1,
}: {
  d: string;
  from: number;
  to: number;
  color?: string;
}) {
  const dur = `${CYCLE}s`;
  const motionKeyTimes = `0;${from};${to};1`;
  const fadeKeyTimes = `0;${from};${from};${to};${to};1`;

  return (
    <g>
      <circle r={9} fill={color} opacity={0}>
        <animateMotion
          path={d}
          dur={dur}
          repeatCount="indefinite"
          calcMode="linear"
          keyPoints="0;0;1;1"
          keyTimes={motionKeyTimes}
        />
        <animate
          attributeName="opacity"
          dur={dur}
          repeatCount="indefinite"
          values="0;0;0.22;0.22;0;0"
          keyTimes={fadeKeyTimes}
        />
      </circle>
      <circle r={4.5} fill={color} opacity={0}>
        <animateMotion
          path={d}
          dur={dur}
          repeatCount="indefinite"
          calcMode="linear"
          keyPoints="0;0;1;1"
          keyTimes={motionKeyTimes}
        />
        <animate
          attributeName="opacity"
          dur={dur}
          repeatCount="indefinite"
          values="0;0;1;1;0;0"
          keyTimes={fadeKeyTimes}
        />
      </circle>
    </g>
  );
}

/** A ring that flashes on a node as the token lands on it. */
function Pulse({
  box,
  at,
  color = TOKEN.series1,
}: {
  box: Box;
  at: number;
  color?: string;
}) {
  const lead = Math.max(at - 0.02, 0);
  const tail = Math.min(at + 0.08, 1);
  return (
    <rect
      x={box.x - 3}
      y={box.y - 3}
      width={box.w + 6}
      height={box.h + 6}
      rx={13}
      stroke={color}
      opacity={0}
    >
      <animate
        attributeName="opacity"
        dur={`${CYCLE}s`}
        repeatCount="indefinite"
        values="0;0;0.9;0;0"
        keyTimes={`0;${lead};${at};${tail};1`}
      />
    </rect>
  );
}
