"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { navItems, identity } from "@/content/resume";
import Magnetic from "@/components/fx/Magnetic";
import { EASE } from "@/lib/motion";

export default function Nav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  /* Lock the page while the mobile sheet is open. */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      {/* Scroll progress hairline */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left bg-gradient-to-r from-violet-600 via-neon to-violet-400"
      />

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "py-3" : "py-5"
        }`}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          {/* Wordmark */}
          <Magnetic strength={0.25}>
            <Link
              href="/"
              className="group flex items-center gap-2.5"
              aria-label={`${identity.name} — home`}
            >
              <span className="relative flex h-8 w-8 items-center justify-center">
                <span className="absolute inset-0 rounded-lg bg-gradient-to-br from-violet-600 to-neon opacity-90 transition-transform duration-500 group-hover:rotate-[18deg]" />
                <span className="relative font-display text-sm font-bold text-white">
                  A
                </span>
              </span>
              <span className="hidden font-display text-[15px] font-semibold tracking-tight text-ink sm:block">
                {identity.name}
              </span>
            </Link>
          </Magnetic>

          {/* Desktop nav */}
          <nav
            className={`hidden items-center gap-1 rounded-full px-2 py-1.5 transition-all duration-500 lg:flex ${
              scrolled ? "glass-strong" : "glass"
            }`}
            aria-label="Primary"
          >
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-600 to-violet-500"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      active ? "text-white" : "text-ink-2 hover:text-violet-700"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Command palette trigger */}
            <Magnetic strength={0.3}>
              <button
                type="button"
                onClick={onOpenPalette}
                data-cursor="link"
                className="glass hidden items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-medium text-ink-2 transition-colors hover:text-violet-700 sm:flex"
                aria-label="Open command palette"
              >
                <SearchIcon />
                <span className="font-mono text-[11px] tracking-wide">⌘K</span>
              </button>
            </Magnetic>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="glass flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              <span className="relative block h-3 w-4">
                <motion.span
                  animate={menuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE.outExpo }}
                  className="absolute left-0 top-0 h-[1.5px] w-4 rounded-full bg-ink"
                />
                <motion.span
                  animate={menuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE.outExpo }}
                  className="absolute bottom-0 left-0 h-[1.5px] w-4 rounded-full bg-ink"
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-canvas/80 backdrop-blur-xl"
              onClick={() => setMenuOpen(false)}
            />
            <motion.nav
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE.outExpo }}
              className="relative flex h-full flex-col justify-center px-8"
              aria-label="Mobile"
            >
              {navItems.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i + 0.1, duration: 0.5, ease: EASE.outExpo }}
                >
                  <Link
                    href={item.href}
                    className="group flex items-baseline gap-4 border-b border-violet-200/50 py-4"
                  >
                    <span className="font-mono text-xs text-violet-500">
                      {item.index}
                    </span>
                    <span
                      className={`font-display text-3xl font-semibold tracking-tight transition-colors ${
                        pathname === item.href ? "text-violet-700" : "text-ink"
                      } group-hover:text-violet-700`}
                    >
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SearchIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
