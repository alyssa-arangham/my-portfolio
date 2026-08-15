"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LAYER_COLORS, buildNetwork } from "./network";

/**
 * The hero centrepiece: a 5·8·8·3 network suspended in space, running a
 * forward pass on a loop.
 *
 * Performance notes, because a hero that stutters is worse than no hero:
 *   - three draw calls total. Nodes and pulses are `THREE.Points` with a single
 *     shared glow sprite; edges are one `LineSegments`. No per-node meshes.
 *   - the scene graph is built once, imperatively, and handed to R3F as a
 *     `<primitive>`. Per-frame work is writing floats into three typed arrays.
 *   - `frameloop` flips to "never" the moment the hero leaves the viewport or
 *     the tab is hidden, so scrolling down costs nothing.
 *   - dpr is capped at 2 by the caller.
 *
 * Colour notes: no lights, no fog, no clear colour. Everything is unlit and
 * transparent so the lavender page shows straight through, and the node ramp is
 * the `--color-ord-*` scale — depth reads as darkness.
 */

/* --- Layout, in world units ---------------------------------------------- */
const SPREAD_X = 3.25;
const SPREAD_Y = 2.5;
const SPREAD_Z = 0.85;

/** Seconds for one complete input → output pass. */
const PASS_PERIOD = 4.2;
/** Width of the excitation front, in layers. */
const FRONT_SIGMA = 0.32;

/* -------------------------------------------------------------------------- */
/*  Shaders                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Per-point size and alpha need a custom shader — `PointsMaterial` only offers
 * one size for the whole cloud, and the whole idea here is that a node swells
 * as the signal front reaches it.
 */
const POINT_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  uniform float uScale;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    /* gl_PointSize is in framebuffer pixels and ignores the group's scale, so
       both have to be folded back in by hand. */
    gl_PointSize = aSize * uScale * uPixelRatio * (300.0 / max(0.001, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`;

const POINT_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float mask = texture2D(uMap, gl_PointCoord).a;
    if (mask < 0.01) discard;
    /* Hot white core, violet falloff — reads as emission on a light ground
       without needing a bloom pass. */
    vec3 tint = mix(vColor, vec3(1.0), smoothstep(0.62, 1.0, mask) * 0.55);
    gl_FragColor = vec4(tint, mask * vAlpha * uOpacity);
  }
`;

/** A white radial falloff. Vertex colour supplies the hue. */
function makeGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.94)");
    g.addColorStop(0.42, "rgba(255,255,255,0.4)");
    g.addColorStop(0.72, "rgba(255,255,255,0.1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/* -------------------------------------------------------------------------- */
/*  Scene construction                                                        */
/* -------------------------------------------------------------------------- */

type Kit = ReturnType<typeof buildKit>;

function buildKit() {
  const { nodes, edges } = buildNetwork();
  const texture = makeGlowTexture();

  /* --- Nodes ------------------------------------------------------------- */
  const base = new Float32Array(nodes.length * 3);
  const live = new Float32Array(nodes.length * 3);
  const nodeColor = new Float32Array(nodes.length * 3);
  const nodeSize = new Float32Array(nodes.length);
  const nodeAlpha = new Float32Array(nodes.length);

  const colors = LAYER_COLORS.map((hex) => new THREE.Color(hex));

  nodes.forEach((node, i) => {
    base[i * 3] = node.u * SPREAD_X;
    base[i * 3 + 1] = node.v * SPREAD_Y;
    base[i * 3 + 2] = node.w * SPREAD_Z;

    const c = colors[node.layer];
    nodeColor[i * 3] = c.r;
    nodeColor[i * 3 + 1] = c.g;
    nodeColor[i * 3 + 2] = c.b;

    /* The output layer is the answer — give it a little more presence. */
    nodeSize[i] = node.layer === LAYER_COLORS.length - 1 ? 1.0 : 0.84;
    nodeAlpha[i] = 0.7;
  });
  live.set(base);

  const nodeGeometry = new THREE.BufferGeometry();
  const nodePosAttr = new THREE.BufferAttribute(live, 3).setUsage(
    THREE.DynamicDrawUsage
  );
  const nodeSizeAttr = new THREE.BufferAttribute(nodeSize, 1).setUsage(
    THREE.DynamicDrawUsage
  );
  const nodeAlphaAttr = new THREE.BufferAttribute(nodeAlpha, 1).setUsage(
    THREE.DynamicDrawUsage
  );
  nodeGeometry.setAttribute("position", nodePosAttr);
  nodeGeometry.setAttribute("aColor", new THREE.BufferAttribute(nodeColor, 3));
  nodeGeometry.setAttribute("aSize", nodeSizeAttr);
  nodeGeometry.setAttribute("aAlpha", nodeAlphaAttr);
  /* Points never leave this box; skipping frustum culling avoids recomputing
     a bounding sphere every time the positions change. */
  nodeGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

  const pointUniforms = () => ({
    uMap: { value: texture },
    uOpacity: { value: 0 },
    uPixelRatio: { value: 1 },
    uScale: { value: 1 },
  });

  const nodeMaterial = new THREE.ShaderMaterial({
    uniforms: pointUniforms(),
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    transparent: true,
    depthWrite: false,
  });

  const nodePoints = new THREE.Points(nodeGeometry, nodeMaterial);
  nodePoints.frustumCulled = false;

  /* --- Edges ------------------------------------------------------------- */
  const edgePos = new Float32Array(edges.length * 6);
  const edgeColor = new Float32Array(edges.length * 6);
  edges.forEach((edge, i) => {
    const a = colors[nodes[edge.from].layer];
    const b = colors[nodes[edge.to].layer];
    edgeColor[i * 6] = a.r;
    edgeColor[i * 6 + 1] = a.g;
    edgeColor[i * 6 + 2] = a.b;
    edgeColor[i * 6 + 3] = b.r;
    edgeColor[i * 6 + 4] = b.g;
    edgeColor[i * 6 + 5] = b.b;
  });

  const edgeGeometry = new THREE.BufferGeometry();
  const edgePosAttr = new THREE.BufferAttribute(edgePos, 3).setUsage(
    THREE.DynamicDrawUsage
  );
  edgeGeometry.setAttribute("position", edgePosAttr);
  edgeGeometry.setAttribute("color", new THREE.BufferAttribute(edgeColor, 3));
  edgeGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

  const edgeMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const edgeLines = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  edgeLines.frustumCulled = false;

  /* --- Pulses: one travelling dot per edge -------------------------------- */
  const pulsePos = new Float32Array(edges.length * 3);
  const pulseColor = new Float32Array(edges.length * 3);
  const pulseSize = new Float32Array(edges.length);
  const pulseAlpha = new Float32Array(edges.length);
  const neon = new THREE.Color("#a855f7");
  edges.forEach((_, i) => {
    pulseColor[i * 3] = neon.r;
    pulseColor[i * 3 + 1] = neon.g;
    pulseColor[i * 3 + 2] = neon.b;
    pulseSize[i] = 0.42;
  });

  const pulseGeometry = new THREE.BufferGeometry();
  const pulsePosAttr = new THREE.BufferAttribute(pulsePos, 3).setUsage(
    THREE.DynamicDrawUsage
  );
  const pulseSizeAttr = new THREE.BufferAttribute(pulseSize, 1).setUsage(
    THREE.DynamicDrawUsage
  );
  const pulseAlphaAttr = new THREE.BufferAttribute(pulseAlpha, 1).setUsage(
    THREE.DynamicDrawUsage
  );
  pulseGeometry.setAttribute("position", pulsePosAttr);
  pulseGeometry.setAttribute("aColor", new THREE.BufferAttribute(pulseColor, 3));
  pulseGeometry.setAttribute("aSize", pulseSizeAttr);
  pulseGeometry.setAttribute("aAlpha", pulseAlphaAttr);
  pulseGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

  const pulseMaterial = new THREE.ShaderMaterial({
    uniforms: pointUniforms(),
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    transparent: true,
    depthWrite: false,
  });

  const pulsePoints = new THREE.Points(pulseGeometry, pulseMaterial);
  pulsePoints.frustumCulled = false;

  const group = new THREE.Group();
  group.add(edgeLines, nodePoints, pulsePoints);

  return {
    group,
    nodes,
    edges,
    base,
    live,
    texture,
    nodeMaterial,
    pulseMaterial,
    edgeMaterial,
    nodePosAttr,
    nodeSizeAttr,
    nodeAlphaAttr,
    edgePosAttr,
    pulsePosAttr,
    pulseSizeAttr,
    pulseAlphaAttr,
    geometries: [nodeGeometry, edgeGeometry, pulseGeometry],
  };
}

function disposeKit(kit: Kit) {
  kit.geometries.forEach((g) => g.dispose());
  kit.nodeMaterial.dispose();
  kit.pulseMaterial.dispose();
  kit.edgeMaterial.dispose();
  kit.texture.dispose();
}

/* -------------------------------------------------------------------------- */
/*  Animation                                                                 */
/* -------------------------------------------------------------------------- */

function Graph({
  pointer,
}: {
  pointer: RefObject<{ x: number; y: number }>;
}) {
  const kit = useMemo(() => buildKit(), []);
  useEffect(() => () => disposeKit(kit), [kit]);

  /* 0 → 1 power-on ramp, so the graph fades up rather than popping in. */
  const boot = useRef(0);
  const smoothed = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const {
      group,
      nodes,
      edges,
      base,
      live,
      nodePosAttr,
      nodeSizeAttr,
      nodeAlphaAttr,
      edgePosAttr,
      pulsePosAttr,
      pulseSizeAttr,
      pulseAlphaAttr,
    } = kit;

    /* A backgrounded tab hands back a huge delta on return; clamp it or the
       boot ramp and the pointer lerp both snap. */
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.getElapsedTime();

    boot.current = Math.min(1, boot.current + dt / 1.8);
    const bootEase = 1 - Math.pow(1 - boot.current, 3);

    /* --- Framing: fit the graph to whatever box the hero gave us --------- */
    const scale = THREE.MathUtils.clamp(state.viewport.width / 9.0, 0.5, 1.12);
    group.scale.setScalar(scale);

    kit.nodeMaterial.uniforms.uOpacity.value = bootEase;
    kit.nodeMaterial.uniforms.uScale.value = scale;
    kit.nodeMaterial.uniforms.uPixelRatio.value = state.viewport.dpr;
    kit.pulseMaterial.uniforms.uOpacity.value = bootEase;
    kit.pulseMaterial.uniforms.uScale.value = scale;
    kit.pulseMaterial.uniforms.uPixelRatio.value = state.viewport.dpr;
    kit.edgeMaterial.opacity = 0.28 * bootEase;

    /* --- Parallax -------------------------------------------------------- */
    const lerp = Math.min(1, dt * 2.4);
    smoothed.current.x += (pointer.current.x - smoothed.current.x) * lerp;
    smoothed.current.y += (pointer.current.y - smoothed.current.y) * lerp;

    /* A full Y spin would put the graph edge-on twice a cycle and destroy the
       layered read, so the "slow rotation" is a wide, slow oscillation with the
       pointer riding on top of it. */
    group.rotation.y = Math.sin(t * 0.14) * 0.2 + smoothed.current.x * 0.3;
    group.rotation.x = Math.sin(t * 0.11) * 0.06 - smoothed.current.y * 0.16;
    group.position.x = smoothed.current.x * 0.22;
    group.position.y = Math.sin(t * 0.27) * 0.1 - smoothed.current.y * 0.12;

    /* --- Node drift ------------------------------------------------------ */
    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i].phase;
      const o = i * 3;
      live[o] = base[o] + Math.sin(t * 0.34 + p) * 0.07;
      live[o + 1] = base[o + 1] + Math.cos(t * 0.29 + p * 1.3) * 0.1;
      live[o + 2] = base[o + 2] + Math.sin(t * 0.23 + p * 0.7) * 0.14;
    }

    /* --- The forward pass ------------------------------------------------
       `front` sweeps from just before the input layer to just past the output
       layer once per PASS_PERIOD, leaving a beat of quiet at the wrap. */
    const cycle = (t % PASS_PERIOD) / PASS_PERIOD;
    const front = cycle * 3.8 - 0.4;

    const nodeSizes = nodeSizeAttr.array as Float32Array;
    const nodeAlphas = nodeAlphaAttr.array as Float32Array;
    for (let i = 0; i < nodes.length; i++) {
      const d = front - nodes[i].layer;
      const excite = Math.exp(-(d * d) / (2 * FRONT_SIGMA * FRONT_SIGMA));
      const breathe = 1 + Math.sin(t * 1.1 + nodes[i].phase) * 0.06;
      const bulk = nodes[i].layer === 3 ? 1.0 : 0.84;
      nodeSizes[i] = bulk * breathe * (1 + excite * 0.85);
      nodeAlphas[i] = 0.6 + excite * 0.4;
    }

    /* --- Edges + travelling pulses --------------------------------------- */
    const edgePositions = edgePosAttr.array as Float32Array;
    const pulsePositions = pulsePosAttr.array as Float32Array;
    const pulseSizes = pulseSizeAttr.array as Float32Array;
    const pulseAlphas = pulseAlphaAttr.array as Float32Array;

    for (let i = 0; i < edges.length; i++) {
      const edge = edges[i];
      const a = edge.from * 3;
      const b = edge.to * 3;
      const e = i * 6;

      edgePositions[e] = live[a];
      edgePositions[e + 1] = live[a + 1];
      edgePositions[e + 2] = live[a + 2];
      edgePositions[e + 3] = live[b];
      edgePositions[e + 4] = live[b + 1];
      edgePositions[e + 5] = live[b + 2];

      const local = front - edge.gap + edge.jitter * 0.09;
      const p = i * 3;
      if (local < 0 || local > 1) {
        pulseAlphas[i] = 0;
        /* Park it on the source node so a stale position never flashes. */
        pulsePositions[p] = live[a];
        pulsePositions[p + 1] = live[a + 1];
        pulsePositions[p + 2] = live[a + 2];
        continue;
      }

      pulsePositions[p] = live[a] + (live[b] - live[a]) * local;
      pulsePositions[p + 1] = live[a + 1] + (live[b + 1] - live[a + 1]) * local;
      pulsePositions[p + 2] = live[a + 2] + (live[b + 2] - live[a + 2]) * local;

      const envelope = Math.sin(Math.PI * local);
      pulseAlphas[i] = envelope * 0.95;
      pulseSizes[i] = 0.3 + envelope * 0.26;
    }

    nodePosAttr.needsUpdate = true;
    nodeSizeAttr.needsUpdate = true;
    nodeAlphaAttr.needsUpdate = true;
    edgePosAttr.needsUpdate = true;
    pulsePosAttr.needsUpdate = true;
    pulseSizeAttr.needsUpdate = true;
    pulseAlphaAttr.needsUpdate = true;
  });

  return <primitive object={kit.group} />;
}

/* -------------------------------------------------------------------------- */
/*  Canvas                                                                    */
/* -------------------------------------------------------------------------- */

export default function NeuralNetScene({ onReady }: { onReady?: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [live, setLive] = useState(true);

  /* The canvas sits behind the copy and is pointer-events:none, so R3F's own
     `state.pointer` would never update. Tracking the window instead means the
     graph also leans while the cursor is over the headline. */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  /* Render nothing at all once the hero is scrolled past or the tab is hidden. */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    let onscreen = true;
    const sync = () => setLive(onscreen && !document.hidden);

    const io = new IntersectionObserver(
      ([entry]) => {
        onscreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0 }
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={wrapRef} className="h-full w-full" style={{ pointerEvents: "none" }}>
      <Canvas
        frameloop={live ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 9.6], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.setClearAlpha(0);
          onReady?.();
        }}
      >
        <Graph pointer={pointer} />
      </Canvas>
    </div>
  );
}
