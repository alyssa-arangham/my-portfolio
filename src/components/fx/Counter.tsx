"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";

/**
 * Count-up figure that runs once when scrolled into view.
 * Honours reduced motion by rendering the final value immediately.
 */
export default function Counter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1.6,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const [display, setDisplay] = useState(0);

  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, {
    duration: duration * 1000,
    bounce: 0,
  });

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplay(value);
      return;
    }
    motionValue.set(value);
  }, [inView, value, motionValue]);

  useEffect(() => {
    return spring.on("change", (v) => setDisplay(v));
  }, [spring]);

  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className={`tabular ${className}`}>
      {/* The true value is always in the DOM for assistive tech. */}
      <span className="sr-only-abs">{`${prefix}${value}${suffix}`}</span>
      <span aria-hidden>
        {prefix}
        {formatted}
        {suffix}
      </span>
    </span>
  );
}

/**
 * A figure that scrambles through digits before settling — used sparingly,
 * for the hero dashboard only.
 */
export function ScrambleCounter({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const [text, setText] = useState("0");

  useEffect(() => {
    if (!inView) return;
    const target = String(value);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setText(target);
      return;
    }

    let frame = 0;
    const total = 34;
    const id = window.setInterval(() => {
      frame += 1;
      const settled = Math.floor((frame / total) * target.length);
      const next = target
        .split("")
        .map((c, i) =>
          i < settled ? c : String(Math.floor(Math.random() * 10))
        )
        .join("");
      setText(next);
      if (frame >= total) {
        setText(target);
        window.clearInterval(id);
      }
    }, 34);

    return () => window.clearInterval(id);
  }, [inView, value]);

  return (
    <motion.span ref={ref} className={`tabular ${className}`}>
      <span className="sr-only-abs">{`${value}${suffix}`}</span>
      <span aria-hidden>
        {text}
        {suffix}
      </span>
    </motion.span>
  );
}
