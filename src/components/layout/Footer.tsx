"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { identity, navItems, socials } from "@/content/resume";
import { Container } from "@/components/ui/primitives";
import Magnetic from "@/components/fx/Magnetic";
import KineticText from "@/components/fx/KineticText";
import { EASE } from "@/lib/motion";

export default function Footer() {
  const year = 2026;

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-violet-200/60">
      <div aria-hidden className="aurora pointer-events-none absolute inset-0 -z-10 opacity-70" />

      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <KineticText
              as="p"
              onScroll
              text="Let's build something measurable."
              magnetic
              radius={150}
              strength={12}
              className="max-w-sm font-display text-2xl font-semibold leading-tight tracking-tight text-ink"
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-3">
              Open to conversations about data science, applied ML, and
              generative-AI systems that have to survive production.
            </p>
            <Magnetic strength={0.3} className="mt-6">
              <Link
                href="/contact"
                data-cursor="link"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-700 to-violet-500 px-5 py-2.5 text-sm font-medium text-white shadow-[0_10px_30px_-10px_rgba(109,40,217,0.8)] transition-shadow hover:shadow-[0_14px_40px_-10px_rgba(168,85,247,0.9)]"
              >
                Start a conversation
                <ArrowIcon />
              </Link>
            </Magnetic>
          </div>

          <nav aria-label="Footer">
            <h2 className="label-mono mb-4">Navigate</h2>
            <ul className="space-y-2.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-baseline gap-2.5 text-sm text-ink-2 transition-colors hover:text-violet-700"
                  >
                    <span className="font-mono text-[10px] text-violet-400">
                      {item.index}
                    </span>
                    <span className="relative">
                      {item.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-violet-600 transition-all duration-300 group-hover:w-full" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="label-mono mb-4">Elsewhere</h2>
            <ul className="space-y-2.5">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group inline-flex items-center gap-2 text-sm text-ink-2 transition-colors hover:text-violet-700"
                  >
                    <span className="relative">
                      {s.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-violet-600 transition-all duration-300 group-hover:w-full" />
                    </span>
                    <motion.span
                      aria-hidden
                      className="text-violet-400"
                      whileHover={{ x: 2, y: -2 }}
                    >
                      ↗
                    </motion.span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: EASE.outExpo }}
          className="mt-14 h-px origin-left bg-gradient-to-r from-violet-300 via-violet-200 to-transparent"
        />

        <div className="mt-6 flex flex-col gap-3 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {identity.name}. Built with Next.js, Framer Motion & Three.js.
          </p>
          <p className="font-mono text-[11px]">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-series-3 align-middle" />
            Press <kbd className="rounded bg-white/70 px-1.5 py-0.5 ring-1 ring-violet-200">⌘K</kbd> anywhere
          </p>
        </div>
      </Container>
    </footer>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12h14m0 0-6-6m6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
