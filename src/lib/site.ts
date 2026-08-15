/**
 * The canonical origin, used by metadata (canonical + OG), sitemap.xml and
 * robots.txt. Getting this wrong is an SEO bug that is invisible locally, so it
 * is resolved once, here, rather than hardcoded in three places.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_SITE_URL          — set this when using a custom domain.
 *   2. URL                           — Netlify's primary site URL. Netlify sets
 *      this at build time (e.g. https://alisha.netlify.app). Deliberately not
 *      DEPLOY_PRIME_URL, which is per-deploy and would make branch previews
 *      advertise themselves as canonical.
 *   3. VERCEL_PROJECT_PRODUCTION_URL — Vercel's stable production domain.
 *      (Not VERCEL_URL, which is per-deployment for the same reason.)
 *   4. localhost                     — development.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return normalise(explicit);

  /* `URL` is a generic name, so only trust it when it really is an origin. */
  const netlify = process.env.URL;
  if (netlify && /^https?:\/\//.test(netlify)) return normalise(netlify);

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;

  return "http://localhost:3000";
}

function normalise(url: string): string {
  return url.trim().replace(/\/$/, "");
}

export const SITE_URL = resolveSiteUrl();
