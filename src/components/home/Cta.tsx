"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Magnetic from "@/components/fx/Magnetic";
import { ArrowIcon } from "./icons";

/**
 * The home page's two button shapes. Both lean toward the pointer and both tell
 * the custom cursor they are links; only the fill differs, so the hero and the
 * closing band can't drift apart.
 */

export function PrimaryCta({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Magnetic strength={0.3}>
      <Link
        href={href}
        data-cursor="link"
        className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-700 to-violet-500 px-6 py-3.5 text-sm font-medium text-white shadow-[0_12px_34px_-12px_rgba(109,40,217,0.9)] transition-shadow duration-500 hover:shadow-[0_18px_46px_-12px_rgba(168,85,247,0.95)]"
      >
        {children}
        <ArrowIcon className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
      </Link>
    </Magnetic>
  );
}

export function GhostCta({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Magnetic strength={0.24}>
      <Link
        href={href}
        data-cursor="link"
        className="glass edge-light group inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-medium text-ink-2 transition-colors duration-300 hover:text-violet-700"
      >
        {children}
        <ArrowIcon className="text-violet-500 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
      </Link>
    </Magnetic>
  );
}
