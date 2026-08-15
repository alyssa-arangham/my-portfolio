"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type RefObject,
} from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { EASE, VIEWPORT } from "@/lib/motion";

/**
 * Character-level kinetic typography.
 *
 * Each glyph is an independent body: it enters on a stagger, and — when
 * `magnetic` is on — is displaced by the pointer with a distance falloff, so
 * letters near the cursor lift and lean while the rest stay put.
 *
 * Entrance and magnetism live on two nested spans on purpose. Both want to
 * write `y`; giving each its own element keeps the spring and the variant from
 * overwriting one another.
 *
 * Accessibility: split glyphs are aria-hidden and the real string is exposed
 * once via aria-label, so screen readers and copy/paste get clean text.
 */

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Seconds between each character's entrance. */
  stagger?: number;
  delay?: number;
  /** Pointer-driven per-character displacement. */
  magnetic?: boolean;
  /** Pixel radius of the magnetic field. */
  radius?: number;
  /** Peak displacement in px. */
  strength?: number;
  /** Animate on scroll into view rather than on mount. */
  onScroll?: boolean;
  /** Skip the entrance entirely (already-visible text). */
  noEntrance?: boolean;
};

export default function KineticText({
  text,
  as = "span",
  className = "",
  stagger = 0.028,
  delay = 0,
  magnetic = false,
  radius = 140,
  strength = 16,
  onScroll = false,
  noEntrance = false,
}: Props) {
  const containerRef = useRef<HTMLElement>(null);
  const pointerX = useMotionValue(-9999);
  const pointerY = useMotionValue(-9999);
  const [active, setActive] = useState(false);

  /* Memoised: `motion(tag)` creates a new component type, and doing that
     during render would remount every glyph on each pass. */
  const MotionTag = useMemo(() => motion.create(as as ElementType), [as]);

  const words = useMemo(() => text.split(" "), [text]);

  useEffect(() => {
    if (!magnetic) return;
    const el = containerRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointerX.set(e.clientX - r.left);
      pointerY.set(e.clientY - r.top);
      setActive(true);
    };
    const onLeave = () => {
      pointerX.set(-9999);
      pointerY.set(-9999);
      setActive(false);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [magnetic, pointerX, pointerY]);

  const animateProps = noEntrance
    ? {}
    : onScroll
      ? { initial: "hidden" as const, whileInView: "show" as const, viewport: VIEWPORT }
      : { initial: "hidden" as const, animate: "show" as const };

  return (
    <MotionTag
      ref={containerRef}
      aria-label={text}
      className={`inline-block ${className}`}
      style={{ perspective: 800 }}
      {...animateProps}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
    >
      {words.map((word, wi) => (
        <span
          key={`${word}-${wi}`}
          aria-hidden
          className="inline-block whitespace-nowrap"
          style={{ transformStyle: "preserve-3d" }}
        >
          {Array.from(word).map((char, ci) => (
            <Char
              key={`${char}-${ci}`}
              char={char}
              containerRef={containerRef}
              magnetic={magnetic && active}
              pointerX={pointerX}
              pointerY={pointerY}
              radius={radius}
              strength={strength}
              noEntrance={noEntrance}
            />
          ))}
          {/* A real space between words, so line-breaking still works. */}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </MotionTag>
  );
}

function Char({
  char,
  containerRef,
  magnetic,
  pointerX,
  pointerY,
  radius,
  strength,
  noEntrance,
}: {
  char: string;
  containerRef: RefObject<HTMLElement | null>;
  magnetic: boolean;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  radius: number;
  strength: number;
  noEntrance: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  /* Glyph centre in the SAME coordinate space as the pointer values:
     offset from the container's top-left. */
  const centre = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    const container = containerRef.current;
    if (!el || !container) return;

    const measure = () => {
      const cr = container.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      centre.current = {
        x: er.left - cr.left + er.width / 2,
        y: er.top - cr.top + er.height / 2,
      };
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener("resize", measure);
    /* Web fonts land after first paint and shift every glyph. */
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef]);

  /** Normalised falloff: 1 at the pointer, 0 at `radius` and beyond. */
  const falloff = useTransform<number, number>(
    [pointerX, pointerY],
    ([px, py]: number[]) => {
      if (!magnetic) return 0;
      const dx = px - centre.current.x;
      const dy = py - centre.current.y;
      const dist = Math.hypot(dx, dy);
      if (dist > radius) return 0;
      // Cosine ease, so the field has no hard edge.
      return (Math.cos((dist / radius) * Math.PI) + 1) / 2;
    }
  );

  const rawY = useTransform(falloff, (f) => -f * strength);
  const rawScale = useTransform(falloff, (f) => 1 + f * 0.18);
  const rawRotate = useTransform<number, number>(
    [pointerX, falloff],
    ([px, f]: number[]) => {
      if (!f) return 0;
      const dx = px - centre.current.x;
      return Math.max(-12, Math.min(12, (-dx / radius) * 14 * f));
    }
  );

  const spring = { stiffness: 320, damping: 22, mass: 0.45 };
  const y = useSpring(rawY, spring);
  const scale = useSpring(rawScale, spring);
  const rotate = useSpring(rawRotate, spring);

  return (
    /* Outer span owns the entrance; inner span owns the magnetic field. */
    <motion.span
      className="inline-block"
      style={{ transformStyle: "preserve-3d" }}
      variants={
        noEntrance
          ? undefined
          : {
              hidden: { opacity: 0, y: "0.6em", rotateX: -60 },
              show: {
                opacity: 1,
                y: "0em",
                rotateX: 0,
                transition: { duration: 0.8, ease: EASE.outExpo },
              },
            }
      }
    >
      <motion.span
        ref={ref}
        className="inline-block origin-bottom will-change-transform"
        style={{ y, scale, rotate }}
      >
        {char}
      </motion.span>
    </motion.span>
  );
}
