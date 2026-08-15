import type { MetadataRoute } from "next";
import { navItems } from "@/content/resume";

const SITE_URL = "https://alisha-arangham.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return navItems.map((item) => ({
    url: `${SITE_URL}${item.href === "/" ? "" : item.href}`,
    lastModified: new Date("2026-08-15"),
    changeFrequency: "monthly" as const,
    priority: item.href === "/" ? 1 : 0.8,
  }));
}
