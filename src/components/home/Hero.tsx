"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { identity, liveKeywords } from "@/content/resume";
import { Container } from "@/components/ui/primitives";
import KineticText from "@/components/fx/KineticText";
import { LiveCopy } from "@/components/fx/LiveWord";
import { usePrefersReducedMotion } from "@/hooks/usePointerCapabilities";
import { EASE } from "@/lib/motion";
import { LAYER_SIZES } from "./network";
import { KEYWORD_GLOSSARY } from "./glossary";
import { GhostCta, PrimaryCta } from "./Cta";
import HeroVisual from "./HeroVisual";
import StatusDot from "./StatusDot";
import { ArrowDownIcon } from "./icons";

/**
 * The full-viewport opening. Copy sits left, the network runs behind and to the
 * right, and a scrim keeps the two from fighting.
 *
 * Every claim on this screen comes from `@/content/resume` — the tagline and
 * the value proposition verbatim, the third line a re-articulation of the
 * skills blurbs and the ongoing-practice entries.
 */
export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  /* The whole copy column drifts up and dissolves as the hero is scrolled out,
     so the transition into the marquee feels like one continuous move. */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const copyOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);

  const topology = LAYER_SIZES.join(" · ");

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-28 pt-32 sm:pt-36"
    >
      {/* --- Ambient lab lighting ------------------------------------------ */}
      <div aria-hidden className="aurora pointer-events-none absolute inset-0 -z-30" />
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 -z-30 opacity-70 [mask-image:radial-gradient(90%_70%_at_60%_40%,#000,transparent)]"
      />

      {/* --- The network ----------------------------------------------------
          Readability comes from masking the graph itself rather than painting a
          scrim over it: a scrim is opaque canvas, and against the aurora it
          leaves a visible vertical seam. The mask just fades the graph out
          where the copy needs the space — under the text on narrow screens, off
          the left edge on wide ones. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 -z-20 w-full lg:left-[32%] lg:w-auto"
      >
        <div className="absolute inset-0 opacity-45 [mask-image:radial-gradient(56%_44%_at_50%_46%,transparent,#000_80%)] sm:opacity-55 lg:opacity-100 lg:[mask-image:linear-gradient(to_right,transparent_2%,#000_44%)]">
          <HeroVisual />
        </div>
      </div>

      {/* --- Instrument-panel caption for the graph ------------------------- */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.1, ease: EASE.outExpo }}
        className="pointer-events-none absolute bottom-10 right-8 z-10 hidden items-center gap-2.5 lg:flex"
      >
        <StatusDot />
        {/* Don't claim a running loop when the fallback is a still diagram. */}
        <span className="label-mono">
          {topology} — {reduced ? "feed-forward network" : "forward pass, on loop"}
        </span>
      </motion.div>

      {/* --- Copy ----------------------------------------------------------- */}
      {/* Default container width, so the headline starts on the same vertical
          line as the wordmark and every interior page's <PageHeader>. */}
      <Container className="relative z-10">
        <motion.div
          style={{ opacity: copyOpacity, y: copyY }}
          className="max-w-[34rem] sm:max-w-[42rem]"
        >
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE.outExpo }}
            className="glass edge-light inline-flex items-center gap-2.5 rounded-full py-1.5 pl-3 pr-4"
          >
            <StatusDot />
            <span className="label-mono">
              {identity.role}
              <span className="mx-2 text-violet-300">/</span>
              {identity.location}
            </span>
          </motion.div>

          {/* Name */}
          <h1
            aria-label={identity.name}
            className="mt-7 font-display text-[clamp(3.5rem,12vw,10rem)] font-semibold leading-[0.86] tracking-[-0.045em]"
          >
            <span className="block text-ink">
              <KineticText
                as="span"
                text={identity.firstName}
                magnetic
                radius={210}
                strength={26}
                stagger={0.03}
                delay={0.1}
              />
            </span>
            <span className="relative block text-violet-700">
              {/* Bloom behind the surname — the gradient effect without the
                  background-clip:text fragility around transformed glyphs. */}
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-x-6 -inset-y-4 -z-10 rounded-full bg-[radial-gradient(60%_70%_at_30%_50%,rgba(168,85,247,0.22),transparent_70%)] blur-xl"
              />
              <KineticText
                as="span"
                text={identity.lastName}
                magnetic
                radius={210}
                strength={26}
                stagger={0.03}
                delay={0.22}
              />
            </span>
          </h1>

          {/* Tagline — resume verbatim, and it carries three live keywords. */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: EASE.outExpo }}
            className="mt-8 font-display text-[clamp(1.1rem,2.2vw,1.5rem)] font-medium leading-snug tracking-tight text-ink-2"
          >
            <LiveCopy
              text={identity.tagline}
              phrases={liveKeywords}
              glossary={KEYWORD_GLOSSARY}
            />
          </motion.p>

          {/* Value proposition */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease: EASE.outExpo }}
            className="mt-5 max-w-xl text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-ink-2"
          >
            <LiveCopy
              text={identity.valueProp}
              phrases={liveKeywords}
              glossary={KEYWORD_GLOSSARY}
            />
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.72, ease: EASE.outExpo }}
            className="mt-4 hidden max-w-xl text-[15px] leading-relaxed text-ink-3 sm:block"
          >
            <LiveCopy
              text="Four years of it — Generative AI grounded in citations you can check, MLOps that turns notebooks into systems, and Research reproduced end-to-end, one paper a quarter."
              phrases={liveKeywords}
              glossary={KEYWORD_GLOSSARY}
            />
          </motion.p>

          {/* Calls to action */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.84, ease: EASE.outExpo }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <PrimaryCta href="/projects">View projects</PrimaryCta>
            <GhostCta href="/contact">Get in touch</GhostCta>
          </motion.div>
        </motion.div>
      </Container>

      {/* --- Scroll cue ------------------------------------------------------ */}
      <motion.div
        style={{ opacity: cueOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.3 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="label-mono">Scroll</span>
          <motion.span
            aria-hidden
            className="text-violet-500"
            animate={reduced ? undefined : { y: [0, 7, 0], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDownIcon />
          </motion.span>
        </motion.div>
      </motion.div>
    </section>
  );
}
