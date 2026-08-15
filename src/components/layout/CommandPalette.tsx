"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { identity, navItems, projects, socials } from "@/content/resume";
import { EASE } from "@/lib/motion";

type Command = {
  id: string;
  label: string;
  hint?: string;
  group: "Navigate" | "Projects" | "Connect" | "Lab";
  keywords?: string;
  run: () => void;
};

/**
 * ⌘K / Ctrl-K navigation. Also the home of a couple of easter eggs.
 */
export default function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    onOpenChange(false);
    setQuery("");
    setActive(0);
  }, [onOpenChange]);

  const commands = useMemo<Command[]>(() => {
    const nav: Command[] = navItems.map((n) => ({
      id: `nav-${n.href}`,
      label: n.label,
      hint: n.description,
      group: "Navigate",
      keywords: n.description,
      run: () => {
        router.push(n.href);
        close();
      },
    }));

    const proj: Command[] = projects.map((p) => ({
      id: `project-${p.id}`,
      label: p.title,
      hint: p.year,
      group: "Projects",
      keywords: `${p.stack.join(" ")} ${p.topics.join(" ")}`,
      run: () => {
        router.push(`/projects#${p.id}`);
        close();
      },
    }));

    const connect: Command[] = socials.map((s) => ({
      id: `social-${s.label}`,
      label: s.label,
      hint: s.handle,
      group: "Connect",
      keywords: s.handle,
      run: () => {
        if (s.href.startsWith("http")) window.open(s.href, "_blank", "noopener");
        else window.location.href = s.href;
        close();
      },
    }));

    const lab: Command[] = [
      {
        id: "lab-copy-email",
        label: "Copy email address",
        hint: identity.email,
        group: "Lab",
        keywords: "clipboard mail contact",
        run: () => {
          navigator.clipboard?.writeText(identity.email);
          close();
        },
      },
      {
        id: "lab-gradient",
        label: "Run gradient descent",
        hint: "Scroll to the bottom, smoothly",
        group: "Lab",
        keywords: "easter egg optimizer sgd",
        run: () => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
          close();
        },
      },
      {
        id: "lab-overfit",
        label: "Overfit the page",
        hint: "Do not do this in production",
        group: "Lab",
        keywords: "easter egg regularization dropout",
        run: () => {
          document.documentElement.animate(
            [
              { filter: "saturate(1) hue-rotate(0deg)" },
              { filter: "saturate(2.4) hue-rotate(24deg)" },
              { filter: "saturate(1) hue-rotate(0deg)" },
            ],
            { duration: 1600, easing: "cubic-bezier(0.16,1,0.3,1)" }
          );
          close();
        },
      },
    ];

    return [...nav, ...proj, ...connect, ...lab];
  }, [router, close]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.hint ?? ""} ${c.keywords ?? ""} ${c.group}`
        .toLowerCase()
        .includes(q)
    );
  }, [commands, query]);

  /* Reset the highlight whenever the result set changes shape. */
  useEffect(() => setActive(0), [query]);

  /* Global hotkey */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape" && open) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange, close]);

  /* Focus the input and lock the page while open. */
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % Math.max(filtered.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
    }
  };

  /* Keep the highlighted row in view. */
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  let runningIndex = -1;
  const groups: Command["group"][] = ["Navigate", "Projects", "Lab", "Connect"];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div
            className="absolute inset-0 bg-violet-950/20 backdrop-blur-md"
            onClick={close}
          />

          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.32, ease: EASE.outExpo }}
            className="glass-strong relative w-full max-w-xl overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-3 border-b border-violet-200/70 px-4">
              <span className="text-violet-500" aria-hidden>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                  <path
                    d="m20 20-3.5-3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search pages, projects, experiments…"
                aria-label="Search commands"
                className="w-full bg-transparent py-4 text-[15px] text-ink outline-none placeholder:text-ink-4"
              />
              <kbd className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[10px] text-ink-3 ring-1 ring-violet-200">
                ESC
              </kbd>
            </div>

            <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
              {filtered.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-ink-3">
                  No matches. Even the best retriever returns empty sometimes.
                </p>
              )}

              {groups.map((group) => {
                const rows = filtered.filter((c) => c.group === group);
                if (!rows.length) return null;
                return (
                  <div key={group} className="mb-1">
                    <div className="label-mono px-3 py-2">{group}</div>
                    {rows.map((cmd) => {
                      runningIndex += 1;
                      const index = runningIndex;
                      const isActive = index === active;
                      return (
                        <button
                          key={cmd.id}
                          data-index={index}
                          onClick={cmd.run}
                          onPointerEnter={() => setActive(index)}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                            isActive ? "bg-violet-600 text-white" : "text-ink-2"
                          }`}
                        >
                          <span className="text-sm font-medium">{cmd.label}</span>
                          {cmd.hint && (
                            <span
                              className={`truncate font-mono text-[11px] ${
                                isActive ? "text-violet-100" : "text-ink-4"
                              }`}
                            >
                              {cmd.hint}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 border-t border-violet-200/70 px-4 py-2.5 font-mono text-[10px] text-ink-3">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
              <span className="ml-auto">{filtered.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
