import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "404",
  description: "This route was not found in the index.",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] items-center overflow-hidden">
      <div aria-hidden className="aurora pointer-events-none absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="lab-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)]"
      />

      <Container>
        <p className="label-mono">Retrieval miss</p>
        <h1 className="mt-5 font-display text-[clamp(3.5rem,14vw,9rem)] font-semibold leading-none tracking-tight text-gradient">
          404
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-2">
          No document in the index matches this query. The retriever returned an
          empty set — which, to be fair, is the honest answer.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/"
            data-cursor="link"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-700 to-violet-500 px-5 py-2.5 text-sm font-medium text-white shadow-[0_10px_30px_-10px_rgba(109,40,217,0.8)]"
          >
            Back to the lab
          </Link>
          <Link
            href="/projects"
            data-cursor="link"
            className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-ink-2 transition-colors hover:text-violet-700"
          >
            See the projects
          </Link>
        </div>
      </Container>
    </div>
  );
}
