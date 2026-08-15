"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import KineticText from "@/components/fx/KineticText";
import { Container, EyebrowLabel } from "@/components/ui/primitives";
import { EASE } from "@/lib/motion";

/**
 * The shared opening block for every interior page. Keeps the rhythm of the
 * site consistent: eyebrow → kinetic title → standfirst.
 */
export default function PageHeader({
  index,
  eyebrow,
  title,
  standfirst,
  children,
}: {
  index: string;
  eyebrow: string;
  title: string;
  standfirst: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden pb-10 pt-32 sm:pb-16 sm:pt-40">
      <div aria-hidden className="aurora pointer-events-none absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(80%_60%_at_50%_0%,#000,transparent)]"
      />

      <Container>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE.outExpo }}
        >
          <EyebrowLabel index={index}>{eyebrow}</EyebrowLabel>
        </motion.div>

        <KineticText
          as="h1"
          text={title}
          magnetic
          radius={190}
          strength={20}
          stagger={0.022}
          delay={0.12}
          className="mt-6 text-[clamp(2.6rem,7vw,5.4rem)] font-semibold leading-[0.98] text-ink"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: EASE.outExpo }}
          className="mt-7 max-w-2xl text-lg leading-relaxed text-ink-2"
        >
          {standfirst}
        </motion.div>

        {children}
      </Container>
    </header>
  );
}
