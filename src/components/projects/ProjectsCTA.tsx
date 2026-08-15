"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Container, GlassCard } from "@/components/ui/primitives";
import Reveal from "@/components/fx/Reveal";
import KineticText from "@/components/fx/KineticText";
import Magnetic from "@/components/fx/Magnetic";
import { EASE } from "@/lib/motion";

/**
 * The exit. Two routes: the open questions behind these builds, or a
 * conversation about them. Nothing else competes for the click.
 */
const ROUTES = [
  {
    href: "/research",
    index: "05",
    label: "AI Lab",
    line: "The research threads these five projects belong to — and the questions still open.",
  },
  {
    href: "/contact",
    index: "06",
    label: "Contact",
    line: "If one of these is close to a problem you have, start there.",
  },
] as const;

export default function ProjectsCTA() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div aria-hidden className="aurora pointer-events-none absolute inset-0 -z-10" />

      <Container>
        <Reveal>
          <span className="label-mono">What next</span>
        </Reveal>

        <KineticText
          as="h2"
          text="Five builds, five open questions."
          onScroll
          magnetic
          radius={170}
          strength={16}
          className="mt-5 max-w-3xl text-[clamp(1.9rem,4.4vw,3.2rem)] font-semibold leading-[1.04] text-ink"
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {ROUTES.map((route, i) => (
            <motion.div
              key={route.href}
              initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-12%" }}
              transition={{ duration: 0.7, delay: i * 0.09, ease: EASE.outExpo }}
            >
              <Link
                href={route.href}
                data-cursor="view"
                data-cursor-label={route.label}
                className="block h-full rounded-[20px] focus-visible:outline-none"
              >
                <GlassCard
                  strong
                  className="group h-full p-7 transition-shadow duration-500 hover:shadow-lift sm:p-9"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-violet-500">
                      {route.index}
                    </span>
                    <span className="label-mono">Continue</span>
                  </div>

                  <div className="mt-5 flex items-center gap-4">
                    <span className="font-display text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-none tracking-tight text-ink transition-colors group-hover:text-violet-700">
                      {route.label}
                    </span>
                    <Magnetic strength={0.2}>
                      <span
                        aria-hidden
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700 transition-transform duration-500 group-hover:translate-x-1"
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
                          <path
                            d="M2 8h11M9 4l4 4-4 4"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        </svg>
                      </span>
                    </Magnetic>
                  </div>

                  <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-2">
                    {route.line}
                  </p>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
