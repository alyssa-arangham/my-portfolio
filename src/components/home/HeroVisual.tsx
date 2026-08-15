"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import NeuralNetFallback from "./NeuralNetFallback";

/**
 * Decides *which* rendering of the hero graph the visitor gets, and crossfades
 * between them.
 *
 * three.js is ~600KB; it has no business being in the critical path of a first
 * paint, and it has no business running at all for someone who asked for less
 * motion. So the SVG lands first, every time, and the WebGL scene fades in over
 * the top of it once it has compiled — same topology, same colours, so the swap
 * reads as the diagram gaining depth rather than as a flash of new content.
 */
const NeuralNetScene = dynamic(() => import("./NeuralNetScene"), {
  ssr: false,
  loading: () => <NeuralNetFallback />,
});

export default function HeroVisual() {
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);

  /* `usePrefersReducedMotion` can only answer after mount. Waiting for that
     avoids booting a WebGL context and immediately tearing it down. */
  useEffect(() => setMounted(true), []);

  const useWebGL = mounted && !reduced;

  return (
    <div className="relative h-full w-full">
      <div
        className="absolute inset-0 transition-opacity duration-[1200ms] ease-out"
        style={{ opacity: ready ? 0 : 1 }}
      >
        <NeuralNetFallback />
      </div>

      {useWebGL && (
        <div
          className="absolute inset-0 transition-opacity duration-[1200ms] ease-out"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <NeuralNetScene onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
