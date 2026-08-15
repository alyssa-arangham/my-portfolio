# Alisha Arangham — Portfolio

An interactive, multi-page portfolio for a Data Scientist. Built to read as a
research lab rather than a resume.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 (CSS-first `@theme`, no config file) |
| Motion | Framer Motion 12, GSAP, Lenis (inertial scroll) |
| 3D | three.js + React Three Fiber + drei |

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run typecheck
```

## Architecture

```
src/
├── app/                 # routes; each page.tsx is a server component that
│                        # exports metadata and renders a client component
├── components/
│   ├── fx/              # motion primitives (cursor, kinetic text, reveals…)
│   ├── layout/          # nav, footer, command palette, app shell
│   ├── ui/              # design-system primitives
│   └── <route>/         # per-page components
├── content/resume.ts    # SINGLE SOURCE OF TRUTH
├── hooks/
└── lib/motion.ts        # shared easings, springs, variants
```

### Content is data, not markup

Every fact on the site comes from [`src/content/resume.ts`](src/content/resume.ts),
transcribed from `resume.tex`. Pages import typed content and render it — nothing
is hardcoded into JSX. To update the site, edit that one file.

Two conflicts in the source LaTeX were resolved explicitly (both noted in the
file's header comment): the team size is **8** (the summary's figure, not the
5 in the Numerator bullet), and the GitHub handle is **`alyssa-arangham`**
(the displayed text, not the differing `href`).

### Colour is validated, not eyeballed

The data-visualisation palette in `globals.css` was checked with a
colour-vision-deficiency validator against the actual chart surface (`#fbfaff`):

- **Categorical** — `#6d28d9` violet · `#c2410c` rust · `#0e9f6e` teal.
  Worst all-pairs CVD ΔE 10.2, normal-vision ΔE 28.0, all ≥ 3:1 contrast.
- **Ordinal violet** (5 steps) — monotone lightness, ΔL ≥ 0.06 per step,
  light end clears the 2:1 floor.

The skills constellation has 8 categories but uses the **emphasis form**
(one hue + de-emphasis grey, identity carried by cluster position and
selection) rather than 8 competing hues — a network is an all-pairs form, which
caps at three distinguishable colours.

### Accessibility & motion

- Light mode only, by design.
- `prefers-reduced-motion` disables smooth scroll, the custom cursor, the
  particle field, and the preloader; counters render their final value directly.
- The custom cursor only engages on fine pointers; touch keeps the native one.
- Kinetic text exposes the real string via `aria-label` with split glyphs
  hidden, so screen readers and copy/paste get clean text.

### Interaction notes

- `⌘K` / `Ctrl-K` opens the command palette (pages, projects, contact actions).
- Elements opt into cursor states with `data-cursor="link|text|view"` and
  `data-cursor-label="…"`.
- There are a few easter eggs. The console greeting names one of them.

## Deploying

Zero-config on Vercel. If you host elsewhere, update `SITE_URL` in
`src/app/layout.tsx`, `sitemap.ts`, and `robots.ts`.
