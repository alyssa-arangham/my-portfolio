import type { Transition, Variants } from "framer-motion";

/**
 * Shared motion language. Every animation on the site pulls its easing and
 * timing from here so the whole thing feels like one object.
 */

export const EASE = {
  /** Default for entrances — decisive start, long settle. */
  outExpo: [0.16, 1, 0.3, 1] as const,
  outQuint: [0.22, 1, 0.36, 1] as const,
  /** Symmetric, for page transitions and morphs. */
  inOutQuart: [0.76, 0, 0.24, 1] as const,
};

export const SPRING = {
  /** Cursor dot — fast, barely any overshoot. */
  cursor: { stiffness: 1200, damping: 60, mass: 0.35 } as Transition,
  /** Cursor ring — visibly trails the dot. */
  cursorRing: { stiffness: 260, damping: 26, mass: 0.6 } as Transition,
  /** Magnetic pull on buttons. */
  magnetic: { stiffness: 260, damping: 18, mass: 0.55 } as Transition,
  /** Card tilt — soft, never wobbly. */
  tilt: { stiffness: 180, damping: 22, mass: 0.7 } as Transition,
  /** General UI. */
  soft: { stiffness: 200, damping: 28 } as Transition,
} as const;

export const DURATION = {
  fast: 0.32,
  base: 0.6,
  slow: 0.9,
  page: 0.7,
} as const;

/* ---------------------------------------------------------------------- */
/*  Reusable variants                                                     */
/* ---------------------------------------------------------------------- */

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE.outExpo },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DURATION.base, ease: EASE.outExpo } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.base, ease: EASE.outExpo },
  },
};

export const clipReveal: Variants = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  show: {
    clipPath: "inset(0 0% 0 0)",
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

/** Parent that staggers its children. `delayChildren` via custom prop. */
export const stagger = (staggerChildren = 0.07, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});

/** Per-character entrance used by kinetic headlines. */
export const charIn: Variants = {
  hidden: { opacity: 0, y: "0.55em", rotateX: -55 },
  show: {
    opacity: 1,
    y: "0em",
    rotateX: 0,
    transition: { duration: 0.75, ease: EASE.outExpo },
  },
};

/** Standard viewport config — fires once, slightly before fully in view. */
export const VIEWPORT = { once: true, margin: "-12% 0px -12% 0px" } as const;
