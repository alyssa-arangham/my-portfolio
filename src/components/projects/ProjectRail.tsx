"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";

export type RailItem = { id: string; title: string; year: string };

/**
 * "Where am I in this page?" — answered two ways.
 *
 * On wide screens a fixed left rail ticks through the five case studies; below
 * that it collapses to a floating pill, because a five-item rail on a phone is
 * just clutter over the content.
 *
 * Two things worth knowing:
 *
 *  - It renders through a portal to <body>. The app shell wraps every page in
 *    a transformed motion.div, and a transformed ancestor becomes the
 *    containing block for `position: fixed` — without the portal the rail
 *    anchors to the page, not the viewport, and drifts as you scroll.
 *  - Position is derived from the real section elements via the ids the case
 *    studies already publish for deep-linking, so the rail stays decoupled
 *    from the sections themselves.
 */
export default function ProjectRail({ items }: { items: RailItem[] }) {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      /* Slightly above centre: a section feels "current" as soon as its
         masthead settles into the upper half of the viewport. */
      const line = window.innerHeight * 0.42;
      let next = -1;
      let lastBottom = 0;

      items.forEach((item, i) => {
        const el = document.getElementById(item.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= line) next = i;
        if (i === items.length - 1) lastBottom = rect.bottom;
      });

      setActive(lastBottom > 0 && lastBottom < line ? -1 : next);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [items]);

  if (!mounted) return null;

  const visible = active >= 0;
  const total = String(items.length).padStart(2, "0");

  return createPortal(
    <>
      {/* ---- Desktop rail ---------------------------------------------- */}
      <nav
        aria-label="Case study index"
        className="pointer-events-none fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 xl:block 2xl:left-7"
      >
        <AnimatePresence>
          {visible && (
            <motion.ol
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.45, ease: EASE.outExpo }}
              className="space-y-1.5"
            >
              {items.map((item, i) => {
                const current = i === active;
                return (
                  <li key={item.id} className="relative">
                    <a
                      href={`#${item.id}`}
                      data-cursor="link"
                      aria-current={current ? "true" : undefined}
                      aria-label={`${item.title}, ${item.year}`}
                      className="group pointer-events-auto flex items-center gap-2.5 rounded-lg py-1.5"
                    >
                      <span
                        className={`tabular font-mono text-[10px] transition-colors ${
                          current
                            ? "text-violet-700"
                            : "text-ink-4 group-hover:text-violet-600"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <motion.span
                        aria-hidden
                        className={`h-[2px] rounded-full transition-colors ${
                          current
                            ? "bg-violet-600"
                            : "bg-violet-200 group-hover:bg-violet-400"
                        }`}
                        animate={{ width: current ? 28 : 14 }}
                        transition={{ duration: 0.4, ease: EASE.outExpo }}
                      />

                      {/* Title as a hover-only overlay: an always-on label
                          would sit in the gutter and collide with the column
                          of body copy on a 1280px screen. */}
                      <span className="glass-strong pointer-events-none absolute left-full top-1/2 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11.5px] leading-none text-ink opacity-0 shadow-glass transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 xl:block">
                        {item.title}
                      </span>
                    </a>
                  </li>
                );
              })}
            </motion.ol>
          )}
        </AnimatePresence>
      </nav>

      {/* ---- Compact readout, everywhere else --------------------------- */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 xl:hidden">
        <AnimatePresence>
          {visible && (
            <motion.div
              key="pill"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.4, ease: EASE.outExpo }}
              className="glass-strong flex max-w-full items-center gap-3 rounded-full py-2 pl-4 pr-3"
              role="status"
              aria-live="polite"
            >
              <span className="tabular shrink-0 font-mono text-[11px] text-violet-700">
                {String(active + 1).padStart(2, "0")}
                <span className="text-ink-4"> / {total}</span>
              </span>
              <span className="truncate text-[12.5px] font-medium text-ink">
                {items[active]?.title}
              </span>
              <span aria-hidden className="flex shrink-0 items-center gap-1 pl-1">
                {items.map((item, i) => (
                  <span
                    key={item.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === active ? "w-4 bg-violet-600" : "w-1.5 bg-violet-200"
                    }`}
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>,
    document.body
  );
}
