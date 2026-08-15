"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";

const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
  "b", "a",
];

/**
 * Small rewards for curious visitors.
 *
 *   - Konami code → an "activation map" bloom across the viewport
 *   - typing "relu" → the page briefly clips its own negatives away
 *   - a console greeting for anyone who opens devtools
 */
export default function EasterEggs() {
  const [toast, setToast] = useState<string | null>(null);
  const [bloom, setBloom] = useState(false);

  useEffect(() => {
    console.log(
      "%c▚ You opened the console. Good instinct.%c\n" +
        "This site is a Next.js app; every number in it is traceable to a line in resume.tex.\n" +
        "Try the Konami code, or type 'relu'.",
      "color:#7c3aed;font-weight:700;font-size:13px",
      "color:#4a3b6b;font-size:12px"
    );
  }, []);

  useEffect(() => {
    let konamiIndex = 0;
    let typed = "";

    const fire = (message: string) => {
      setToast(message);
      window.setTimeout(() => setToast(null), 3200);
    };

    const onKey = (e: KeyboardEvent) => {
      /* Ignore while the visitor is actually typing somewhere. */
      const el = e.target as HTMLElement | null;
      if (el && /input|textarea/i.test(el.tagName)) return;

      /* Konami */
      const expected = KONAMI[konamiIndex];
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konamiIndex += 1;
        if (konamiIndex === KONAMI.length) {
          konamiIndex = 0;
          setBloom(true);
          fire("Activation map unlocked — every node firing at once.");
          window.setTimeout(() => setBloom(false), 2400);
        }
      } else {
        konamiIndex = e.key === KONAMI[0] ? 1 : 0;
      }

      /* Word triggers */
      if (/^[a-z]$/i.test(e.key)) {
        typed = (typed + e.key.toLowerCase()).slice(-8);

        if (typed.endsWith("relu")) {
          fire("ReLU applied. Negatives clipped to zero.");
          document.documentElement.animate(
            [
              { filter: "contrast(1) brightness(1)" },
              { filter: "contrast(1.9) brightness(1.12)" },
              { filter: "contrast(1) brightness(1)" },
            ],
            { duration: 1100, easing: "cubic-bezier(0.16,1,0.3,1)" }
          );
        }

        if (typed.endsWith("dropout")) {
          fire("Dropout p=0.5 — half the layer just took a break.");
          document
            .querySelectorAll<HTMLElement>("main section, main article")
            .forEach((node) => {
              if (Math.random() > 0.5) return;
              node.animate(
                [{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }],
                { duration: 900, easing: "ease-in-out" }
              );
            });
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <AnimatePresence>
        {bloom && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none fixed inset-0 z-[95]"
          >
            {Array.from({ length: 40 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute rounded-full"
                style={{
                  left: `${(i * 37) % 100}%`,
                  top: `${(i * 61) % 100}%`,
                  width: 8,
                  height: 8,
                  background: "var(--color-neon)",
                  boxShadow: "0 0 24px 6px rgba(168,85,247,0.65)",
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 2.4, 0], opacity: [0, 0.9, 0] }}
                transition={{
                  duration: 1.8,
                  delay: (i % 10) * 0.08,
                  ease: EASE.outExpo,
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            /* x:-50% belongs in the animation, not a Tailwind class — Framer
               owns `transform` here and would overwrite -translate-x-1/2. */
            initial={{ opacity: 0, y: 20, scale: 0.96, x: "-50%" }}
            animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, y: 12, scale: 0.97, x: "-50%" }}
            transition={{ duration: 0.4, ease: EASE.outExpo }}
            className="glass-strong fixed bottom-6 left-1/2 z-[110] rounded-full px-5 py-2.5 text-sm font-medium text-ink"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
