import { identity } from "@/content/resume";

export type MessageDraft = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

/**
 * There is no backend behind this site. The form's only job is to compose a
 * well-formed draft and hand it to whatever mail client the visitor already
 * uses — so the "send" button is really an "open your mail app" button, and
 * the UI says so.
 */
export function buildMailtoHref({ name, email, topic, message }: MessageDraft) {
  const subject = `${topic} — ${name.trim()}`;
  /* CRLF is what RFC 6068 clients expect inside an encoded mailto body. */
  const body = [
    message.trim(),
    "",
    "—",
    name.trim(),
    email.trim(),
  ].join("\r\n");

  const params = new URLSearchParams({ subject, body });
  /* URLSearchParams encodes spaces as "+", which mail clients render
     literally in the subject line. Percent-encoding is the safe form. */
  return `mailto:${identity.email}?${params.toString().replace(/\+/g, "%20")}`;
}
