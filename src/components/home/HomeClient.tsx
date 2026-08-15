"use client";

import Hero from "./Hero";
import TechMarquee from "./TechMarquee";
import AchievementsPanel from "./AchievementsPanel";
import CapabilityTriptych from "./CapabilityTriptych";
import ClosingBand from "./ClosingBand";

/**
 * Home, in five beats: arrival → the stack → the numbers → the work → the door.
 * Home is the one page that does not use <PageHeader>; it owns its own
 * full-bleed opening.
 */
export default function HomeClient() {
  return (
    <>
      <Hero />
      <TechMarquee />
      <AchievementsPanel />
      <CapabilityTriptych />
      <ClosingBand />
    </>
  );
}
