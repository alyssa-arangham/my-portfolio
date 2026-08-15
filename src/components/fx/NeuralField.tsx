"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";

/**
 * The ambient layer: a drifting particle field that wires itself into a
 * neural graph wherever nodes fall close together, plus occasional "data
 * streams" — pulses that travel along an edge and fade.
 *
 * Deliberately restrained: low alpha, low density, violet-on-lavender. It sits
 * behind everything and should read as texture, not as a screensaver.
 *
 * Cheap by construction — it pauses when offscreen or when the tab is hidden,
 * caps density on small viewports, and does nothing at all under reduced motion.
 */

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  /** Slow brightness oscillation so the field breathes. */
  phase: number;
};

type Pulse = {
  from: number;
  to: number;
  t: number;
  speed: number;
};

export default function NeuralField({
  className = "",
  density = 1,
  interactive = true,
}: {
  className?: string;
  /** Multiplier on the auto-computed node count. */
  density?: number;
  interactive?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    let pulses: Pulse[] = [];
    let raf = 0;
    let running = true;

    const pointer = { x: -9999, y: -9999, active: false };
    const LINK_DISTANCE = 132;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* ~1 node per 15k px², clamped — keeps mobile honest. */
      const target = Math.round(
        Math.min(96, Math.max(24, (width * height) / 15000)) * density
      );

      nodes = Array.from({ length: target }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1.1 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
      }));
      pulses = [];
    };

    const spawnPulse = () => {
      if (nodes.length < 2) return;
      const from = Math.floor(Math.random() * nodes.length);
      /* Only fire along an edge that actually exists. */
      const candidates: number[] = [];
      for (let i = 0; i < nodes.length; i++) {
        if (i === from) continue;
        const dx = nodes[i].x - nodes[from].x;
        const dy = nodes[i].y - nodes[from].y;
        if (dx * dx + dy * dy < LINK_DISTANCE * LINK_DISTANCE) candidates.push(i);
      }
      if (!candidates.length) return;
      const to = candidates[Math.floor(Math.random() * candidates.length)];
      pulses.push({ from, to, t: 0, speed: 0.006 + Math.random() * 0.01 });
    };

    let sinceLastPulse = 0;

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      /* --- Move ---------------------------------------------------------- */
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        n.phase += 0.012;

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;

        /* Gentle repulsion from the pointer — the field parts around it. */
        if (interactive && pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 20000 && d2 > 1) {
            const d = Math.sqrt(d2);
            const push = (1 - d / 141) * 0.55;
            n.x += (dx / d) * push;
            n.y += (dy / d) * push;
          }
        }
      }

      /* --- Edges --------------------------------------------------------- */
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK_DISTANCE * LINK_DISTANCE) continue;

          const d = Math.sqrt(d2);
          const strength = 1 - d / LINK_DISTANCE;

          /* Edges near the pointer brighten — the graph notices you. */
          let boost = 0;
          if (interactive && pointer.active) {
            const mx = (nodes[i].x + nodes[j].x) / 2 - pointer.x;
            const my = (nodes[i].y + nodes[j].y) / 2 - pointer.y;
            const md = Math.hypot(mx, my);
            if (md < 190) boost = (1 - md / 190) * 0.5;
          }

          ctx.strokeStyle = `rgba(124, 58, 237, ${strength * 0.16 + boost})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }

      /* --- Nodes --------------------------------------------------------- */
      for (const n of nodes) {
        const breathe = 0.55 + Math.sin(n.phase) * 0.25;
        ctx.fillStyle = `rgba(109, 40, 217, ${breathe * 0.55})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      /* --- Data streams -------------------------------------------------- */
      sinceLastPulse += dt;
      if (sinceLastPulse > 420) {
        sinceLastPulse = 0;
        if (pulses.length < 10) spawnPulse();
      }

      pulses = pulses.filter((p) => p.t <= 1);
      for (const p of pulses) {
        p.t += p.speed;
        const a = nodes[p.from];
        const b = nodes[p.to];
        if (!a || !b) continue;
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const fade = Math.sin(p.t * Math.PI);

        const grad = ctx.createRadialGradient(x, y, 0, x, y, 9);
        grad.addColorStop(0, `rgba(168, 85, 247, ${0.85 * fade})`);
        grad.addColorStop(1, "rgba(168, 85, 247, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let last = performance.now();
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      if (running) draw(dt);
      raf = requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onVisibility = () => {
      running = !document.hidden;
      last = performance.now();
    };

    resize();
    raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /* Stop entirely when scrolled out of view. */
    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting && !document.hidden;
        last = performance.now();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, density, interactive]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
