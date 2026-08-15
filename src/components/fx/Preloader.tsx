"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { identity } from "@/content/resume";
import { EASE } from "@/lib/motion";

const BOOT_LINES = [
  "initializing lab environment",
  "loading feature dictionary",
  "warming inference cache",
  "calibrating prediction sets",
  "ready",
];

/**
 * First-visit boot sequence. Runs once per tab (sessionStorage), skips
 * entirely under reduced motion, and never blocks longer than ~2.2s.
 */
export default function Preloader() {
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);
  const [line, setLine] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("lab-booted");
    if (reduced || seen) return;

    setShow(true);
    document.body.style.overflow = "hidden";

    const started = performance.now();
    const DURATION = 2000;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / DURATION);
      /* Ease so it decelerates into 100 rather than snapping. */
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      setLine(Math.min(BOOT_LINES.length - 1, Math.floor(eased * BOOT_LINES.length)));
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        sessionStorage.setItem("lab-booted", "1");
        window.setTimeout(() => {
          setShow(false);
          document.body.style.overflow = "";
        }, 320);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          exit={{ opacity: 0, filter: "blur(12px)" }}
          transition={{ duration: 0.6, ease: EASE.outExpo }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-canvas"
        >
          <div aria-hidden className="aurora absolute inset-0" />

          {/* Rotating node ring */}
          <motion.svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            aria-hidden
            className="relative"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              const x = 60 + Math.cos(angle) * 40;
              const y = 60 + Math.sin(angle) * 40;
              return (
                <g key={i}>
                  <line
                    x1="60"
                    y1="60"
                    x2={x}
                    y2={y}
                    stroke="var(--color-violet-300)"
                    strokeWidth="1"
                  />
                  <motion.circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill="var(--color-violet-600)"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      delay: i * 0.14,
                    }}
                  />
                </g>
              );
            })}
            <circle cx="60" cy="60" r="6" fill="var(--color-neon)" />
          </motion.svg>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: EASE.outExpo }}
            className="relative mt-8 font-display text-lg font-semibold tracking-tight text-ink"
          >
            {identity.name}
          </motion.p>

          <div className="relative mt-6 w-56">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-violet-200">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-neon"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
              <span>{BOOT_LINES[line]}</span>
              <span className="tabular">{progress}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
