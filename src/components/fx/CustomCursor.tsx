"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { useFinePointer } from "@/hooks/usePointerCapabilities";

/**
 * The lab's pointer.
 *
 *   - a small glowing violet orb that tracks 1:1
 *   - a ring that trails it on a softer spring
 *   - shape changes driven by `data-cursor` on any element
 *   - magnetic snap toward the centre of `data-magnetic` targets
 *   - a short particle trail, and a burst on click
 *
 * Opt an element in with:
 *   data-cursor="link" | "text" | "view" | "drag" | "hide"
 *   data-cursor-label="Read the case study"
 */

type CursorState = "default" | "link" | "text" | "view" | "drag" | "hide";

const RING = {
  default: { size: 38, opacity: 0.55, border: 1.5 },
  link: { size: 68, opacity: 0.9, border: 1.5 },
  text: { size: 92, opacity: 0.35, border: 1 },
  view: { size: 104, opacity: 1, border: 1.5 },
  drag: { size: 78, opacity: 0.8, border: 1.5 },
  hide: { size: 0, opacity: 0, border: 0 },
} as const;

const DOT = {
  default: 7,
  link: 5,
  text: 3,
  view: 0,
  drag: 5,
  hide: 0,
} as const;

type Particle = { id: number; x: number; y: number };

export default function CustomCursor() {
  const enabled = useFinePointer();

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);

  const dotX = useSpring(x, SPRING.cursor);
  const dotY = useSpring(y, SPRING.cursor);
  const ringX = useSpring(x, SPRING.cursorRing);
  const ringY = useSpring(y, SPRING.cursorRing);

  const [state, setState] = useState<CursorState>("default");
  const [label, setLabel] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  const particleId = useRef(0);
  const lastEmit = useRef(0);

  /* --- Toggle the global `cursor: none` rule ---------------------------- */
  useEffect(() => {
    const root = document.documentElement;
    if (enabled) root.classList.add("has-custom-cursor");
    else root.classList.remove("has-custom-cursor");
    return () => root.classList.remove("has-custom-cursor");
  }, [enabled]);

  /* --- Pointer tracking -------------------------------------------------- */
  useEffect(() => {
    if (!enabled) return;

    let magnetTarget: HTMLElement | null = null;

    const resolveState = (el: Element | null): { s: CursorState; l: string | null } => {
      if (!el) return { s: "default", l: null };

      const tagged = el.closest<HTMLElement>("[data-cursor]");
      if (tagged) {
        return {
          s: (tagged.dataset.cursor as CursorState) || "default",
          l: tagged.dataset.cursorLabel ?? null,
        };
      }

      if (el.closest("a, button, [role='button'], input, textarea, select, summary")) {
        return { s: "link", l: null };
      }
      if (el.closest("h1, h2, h3")) return { s: "text", l: null };

      return { s: "default", l: null };
    };

    const onMove = (e: PointerEvent) => {
      setVisible(true);

      /* The cursor layer is pointer-events:none, so the real target is always
         the element underneath — no need for an elementFromPoint hit-test. */
      const el = e.target instanceof Element ? e.target : null;
      const { s, l } = resolveState(el);
      setState(s);
      setLabel(l);

      /* Magnetic pull: bias the cursor toward the centre of the target. */
      const magnet = el?.closest<HTMLElement>("[data-magnetic]") ?? null;
      magnetTarget = magnet;

      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const strength = Number(magnet.dataset.magneticCursor ?? 0.35);
        x.set(e.clientX + (cx - e.clientX) * strength);
        y.set(e.clientY + (cy - e.clientY) * strength);
      } else {
        x.set(e.clientX);
        y.set(e.clientY);
      }

      /* Sparse particle trail — throttled so it never becomes a smear. */
      const now = performance.now();
      if (now - lastEmit.current > 55 && !magnetTarget) {
        lastEmit.current = now;
        const id = particleId.current++;
        setParticles((prev) => [
          ...prev.slice(-6),
          { id, x: e.clientX, y: e.clientY },
        ]);
        window.setTimeout(
          () => setParticles((prev) => prev.filter((p) => p.id !== id)),
          620
        );
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
    };
  }, [enabled, x, y]);

  /* --- Expose cursor position to CSS for the spotlight utility ---------- */
  useEffect(() => {
    if (!enabled) return;
    const unsubX = x.on("change", (v) =>
      document.documentElement.style.setProperty("--cursor-x", `${v}px`)
    );
    const unsubY = y.on("change", (v) =>
      document.documentElement.style.setProperty("--cursor-y", `${v}px`)
    );
    return () => {
      unsubX();
      unsubY();
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const ring = RING[state];
  const dotSize = DOT[state];
  const scale = pressed ? 0.82 : 1;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999]">
      {/* Particle trail */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 0.5, scale: 1 }}
            animate={{ opacity: 0, scale: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{ left: p.x, top: p.y }}
            className="absolute -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-neon"
          />
        ))}
      </AnimatePresence>

      {/* Trailing ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        className="absolute left-0 top-0"
      >
        {/* `x`/`y` at -50% keep the ring centred *through* Framer's transform,
            which would otherwise overwrite a Tailwind -translate-x-1/2. */}
        <motion.div
          animate={{
            x: "-50%",
            y: "-50%",
            width: ring.size,
            height: ring.size,
            opacity: visible ? ring.opacity : 0,
            borderWidth: ring.border,
            scale,
          }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-full border-violet-600"
          style={{
            boxShadow:
              "0 0 18px rgba(168,85,247,0.45), inset 0 0 14px rgba(168,85,247,0.16)",
            backgroundColor:
              state === "view" ? "rgba(109,40,217,0.92)" : "transparent",
            backdropFilter: state === "text" ? "blur(1.5px)" : undefined,
          }}
        />
      </motion.div>

      {/* Label inside the expanded "view" puck */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        className="absolute left-0 top-0"
      >
        <AnimatePresence>
          {label && state === "view" && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="block whitespace-nowrap text-center font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Core dot */}
      <motion.div style={{ x: dotX, y: dotY }} className="absolute left-0 top-0">
        <motion.div
          animate={{
            x: "-50%",
            y: "-50%",
            width: dotSize,
            height: dotSize,
            opacity: visible ? 1 : 0,
            scale,
          }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-full bg-violet-700"
          style={{ boxShadow: "0 0 12px 2px rgba(168,85,247,0.7)" }}
        />
      </motion.div>
    </div>
  );
}
