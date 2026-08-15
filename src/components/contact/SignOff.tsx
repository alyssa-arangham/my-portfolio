"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { identity } from "@/content/resume";
import { Container } from "@/components/ui/primitives";
import KineticText from "@/components/fx/KineticText";
import Magnetic from "@/components/fx/Magnetic";
import NeuralField from "@/components/fx/NeuralField";
import Reveal from "@/components/fx/Reveal";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import CopyEmailButton from "./CopyEmailButton";
import { ArrowRightIcon } from "./icons";

/**
 * The last thing on the site. A wide ambient band that has to land as an
 * ending rather than as leftover page: neural field behind, two parallax
 * planes drifting against each other, and a kinetic sign-off line.
 */
export default function SignOff() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  /* Collapsing the range to zero is how reduced motion is honoured here — the
     hooks still run unconditionally, they just stop producing displacement. */
  const drift = reduced ? 0 : 64;
  const backdropY = useTransform(scrollYProgress, [0, 1], [-drift, drift]);
  const contentY = useTransform(scrollYProgress, [0, 1], [drift * 0.4, -drift * 0.4]);

  return (
    <section
      ref={ref}
      aria-label="Sign-off"
      className="relative isolate overflow-hidden border-y border-violet-200/60 bg-gradient-to-b from-canvas-2 via-canvas-3 to-canvas py-24 sm:py-36"
    >
      {/* --- Ambient planes ------------------------------------------------ */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <motion.div style={{ y: backdropY }} className="absolute inset-x-0 -inset-y-24">
          <div className="aurora absolute inset-0" />
          <div className="absolute inset-0 opacity-70">
            <NeuralField density={0.85} />
          </div>
          <div className="lab-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_50%,#000,transparent)]" />
        </motion.div>
      </div>

      <Container>
        <motion.div style={{ y: contentY }}>
          <Reveal>
            <p className="label-mono">Sign-off</p>
          </Reveal>

          <KineticText
            as="h2"
            onScroll
            magnetic
            radius={200}
            strength={18}
            stagger={0.024}
            text="Bring me the ambiguous problem."
            className="mt-5 max-w-4xl text-[clamp(2.1rem,6.2vw,4.6rem)] font-semibold leading-[1.02] text-ink"
          />
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-ink-2">
              {identity.valueProp}
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Magnetic strength={0.3}>
                <a
                  href={`mailto:${identity.email}`}
                  data-cursor="link"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-700 to-violet-500 px-6 text-[15px] font-medium text-white shadow-[0_16px_36px_-16px_rgba(109,40,217,0.95)] transition-shadow duration-300 hover:shadow-[0_20px_46px_-14px_rgba(168,85,247,1)]"
                >
                  Write an email
                  <ArrowRightIcon className="h-4 w-4" />
                </a>
              </Magnetic>

              <CopyEmailButton />
            </div>
          </Reveal>

          <Reveal delay={0.24}>
            <p className="mt-5 break-all font-mono text-[13px] text-ink-3">
              {identity.email}
            </p>
          </Reveal>

          {/* --- Signature line --------------------------------------------- */}
          <Reveal delay={0.3}>
            <div className="mt-14 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-violet-200/70 pt-6">
              <div>
                <p className="font-display text-xl font-semibold tracking-tight text-ink">
                  {identity.name}
                </p>
                <p className="label-mono mt-1.5">{identity.role}</p>
              </div>
              <p className="label-mono text-left sm:text-right">
                {identity.location}
              </p>
            </div>
          </Reveal>
        </motion.div>
      </Container>
    </section>
  );
}
