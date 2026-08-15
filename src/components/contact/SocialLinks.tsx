"use client";

import { motion } from "framer-motion";
import { socials } from "@/content/resume";
import Magnetic from "@/components/fx/Magnetic";
import { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { ArrowUpRightIcon, SOCIAL_ICONS } from "./icons";

/** Matches SPRING.soft from the shared motion language. */
const CARD_SPRING = { type: "spring", stiffness: 200, damping: 28 } as const;

/** What each channel is actually for — framing, not new facts. */
const CHANNEL_NOTE: Record<string, string> = {
  Email: "The most reliable route. Replies land here.",
  LinkedIn: "Roles, referrals, and the professional record.",
  GitHub: "Code, notebooks, and open-source write-ups.",
  Phone: "For when a conversation beats a thread.",
};

/**
 * The four channels from `socials`, as large tactile cards.
 *
 * `mailto:` and `tel:` deliberately do NOT get target="_blank" — handing a
 * scheme URL to a new tab leaves an empty window behind on most browsers.
 */
export default function SocialLinks() {
  return (
    <section aria-labelledby="contact-channels">
      <h2
        id="contact-channels"
        className="font-display text-2xl font-semibold tracking-tight text-ink"
      >
        Elsewhere
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-2">
        Four ways in. Pick whichever one you already have open.
      </p>

      <RevealGroup stagger={0.07} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {socials.map((social) => {
          const Icon = SOCIAL_ICONS[social.icon];
          const external = social.href.startsWith("http");

          return (
            <RevealItem key={social.label} className="min-w-0">
              <Magnetic strength={0.12} cursorPull={0.22} className="w-full">
                <motion.a
                  href={social.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  data-cursor="link"
                  whileHover={{ y: -4 }}
                  whileTap={{ y: -1 }}
                  transition={CARD_SPRING}
                  className="glass edge-light group relative flex w-full items-center gap-4 rounded-[20px] p-4 transition-shadow duration-300 hover:shadow-glow sm:p-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-100/80 text-violet-700 ring-1 ring-violet-200 transition-colors duration-300 group-hover:bg-violet-700 group-hover:text-white group-hover:ring-violet-500">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium text-ink">
                      {social.label}
                      {/* The ↗ glyph is the visual cue; screen readers get
                          the warning in words. */}
                      {external && (
                        <span className="sr-only-abs"> (opens in a new tab)</span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[11.5px] text-ink-3">
                      {social.handle}
                    </span>
                    <span className="mt-1 hidden text-[12.5px] leading-snug text-ink-4 sm:block">
                      {CHANNEL_NOTE[social.label]}
                    </span>
                  </span>

                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-violet-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-700" />
                </motion.a>
              </Magnetic>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </section>
  );
}
