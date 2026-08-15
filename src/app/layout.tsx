import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import { identity } from "@/content/resume";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500"],
});

const SITE_URL = "https://alisha-arangham.vercel.app";
const DESCRIPTION =
  "Data Scientist with 4+ years across consumer intelligence and financial services — large-scale machine learning, NLP, and generative AI, taken from problem framing to production.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${identity.name} — ${identity.role}`,
    template: `%s — ${identity.name}`,
  },
  description: DESCRIPTION,
  keywords: [
    "Data Scientist",
    "Machine Learning Engineer",
    "NLP",
    "Generative AI",
    "MLOps",
    "Causal Inference",
    "RAG",
    "PyTorch",
    "Alisha Arangham",
  ],
  authors: [{ name: identity.name, url: SITE_URL }],
  creator: identity.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: `${identity.name} — ${identity.role}`,
    title: `${identity.name} — ${identity.role}`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${identity.name} — ${identity.role}`,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: SITE_URL },
};

export const viewport: Viewport = {
  themeColor: "#fdfcff",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

/** Schema.org Person — helps the site show up as a person, not a page. */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: identity.name,
  jobTitle: identity.role,
  description: identity.summary,
  email: `mailto:${identity.email}`,
  telephone: identity.phone,
  url: SITE_URL,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  },
  sameAs: [identity.linkedin, identity.github],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "National Institute of Technology, Silchar",
  },
  knowsAbout: [
    "Machine Learning",
    "Natural Language Processing",
    "Generative AI",
    "Causal Inference",
    "MLOps",
    "Data Engineering",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
