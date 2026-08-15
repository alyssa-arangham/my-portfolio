"use client";

import { useState, type ReactNode } from "react";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import CommandPalette from "@/components/layout/CommandPalette";
import CustomCursor from "@/components/fx/CustomCursor";
import SmoothScroll from "@/components/fx/SmoothScroll";
import Preloader from "@/components/fx/Preloader";
import PageTransition from "@/components/fx/PageTransition";
import EasterEggs from "@/components/fx/EasterEggs";

/**
 * Everything that must live once, at the root, and hold client state.
 * Kept separate from `layout.tsx` so the layout itself stays a server
 * component and the page metadata stays static.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <>
      <Preloader />
      <SmoothScroll />
      <CustomCursor />
      <EasterEggs />

      <a
        href="#main"
        className="sr-only-abs focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-lg focus:bg-violet-700 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <Nav onOpenPalette={() => setPaletteOpen(true)} />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <main id="main">
        <PageTransition>{children}</PageTransition>
      </main>

      <Footer />
    </>
  );
}
