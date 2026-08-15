import type { Metadata } from "next";
import ContactClient from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Alisha Arangham by email, LinkedIn, GitHub, or phone — plus a message composer that pre-fills the draft in your own mail client.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact — Alisha Arangham",
    description:
      "Reach Alisha Arangham by email, LinkedIn, GitHub, or phone — plus a message composer that pre-fills the draft in your own mail client.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
