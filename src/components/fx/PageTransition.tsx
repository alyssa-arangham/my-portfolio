"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";

/**
 * App-like route changes.
 *
 * Two parts: a violet curtain that sweeps up over the viewport on navigation,
 * and a fresh fade-in for the incoming page. Deliberately does NOT use
 * AnimatePresence exit on the page itself — with the App Router that fights
 * the router's own unmount timing and produces flashes of empty layout.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sweeping, setSweeping] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setSweeping(true);
    const t = window.setTimeout(() => setSweeping(false), 620);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <>
      <AnimatePresence>
        {sweeping && (
          <motion.div
            key={`sweep-${pathname}`}
            aria-hidden
            initial={{ scaleY: 0, transformOrigin: "bottom" }}
            animate={{ scaleY: [0, 1, 1, 0] }}
            transition={{
              duration: 0.62,
              times: [0, 0.42, 0.58, 1],
              ease: EASE.inOutQuart,
            }}
            className="pointer-events-none fixed inset-0 z-[90]"
            style={{
              background:
                "linear-gradient(180deg, var(--color-violet-700), var(--color-neon))",
            }}
          />
        )}
      </AnimatePresence>

      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.06, ease: EASE.outExpo }}
      >
        {children}
      </motion.div>
    </>
  );
}
