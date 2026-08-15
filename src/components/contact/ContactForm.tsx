"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { identity } from "@/content/resume";
import { EASE } from "@/lib/motion";
import { SelectField, TextAreaField, TextField } from "./FormField";
import CopyEmailButton from "./CopyEmailButton";
import { buildMailtoHref } from "./mailto";
import { AlertIcon, ArrowRightIcon, CheckIcon } from "./icons";

/* -------------------------------------------------------------------------- */
/*  Model                                                                     */
/* -------------------------------------------------------------------------- */

const TOPICS = [
  "Role or opportunity",
  "Project collaboration",
  "Research collaboration",
  "Mentoring or advice",
  "Something else",
] as const;

const MESSAGE_MAX = 1200;
const MESSAGE_MIN = 20;

/* Deliberately permissive: the only thing worth rejecting client-side is a
   string that cannot possibly be routed. Anything stricter starts refusing
   valid addresses. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FieldName = "name" | "email" | "topic" | "message";
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

/** idle → preparing (draft handed to the OS) → opened. No network, ever. */
type Status = "idle" | "preparing" | "opened";

const ORDER: FieldName[] = ["name", "email", "topic", "message"];

function validate(values: Values): Errors {
  const errors: Errors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please add a name so the reply has somewhere to go.";
  }
  if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "That doesn't look like a complete email address.";
  }
  if (!values.topic) {
    errors.topic = "Pick the closest topic — it becomes the subject line.";
  }

  const message = values.message.trim();
  if (message.length === 0) {
    errors.message = "The message is empty.";
  } else if (message.length < MESSAGE_MIN) {
    errors.message = `A little more context helps — ${MESSAGE_MIN} characters minimum.`;
  }

  return errors;
}

type Notice = { text: string; tone: "error" | "info" | "success" } | null;

const countMessage = (n: number) =>
  n === 1 ? "One field still needs attention." : `${n} fields still need attention.`;

/* -------------------------------------------------------------------------- */
/*  Form                                                                      */
/* -------------------------------------------------------------------------- */

export default function ContactForm() {
  const uid = useId();
  const fieldId = (name: FieldName) => `${uid}-${name}`;

  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    topic: "",
    message: "",
  });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState<Notice>(null);

  const handoffTimer = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (handoffTimer.current !== null) window.clearTimeout(handoffTimer.current);
    };
  }, []);

  /* Errors are derived, never stored — one source of truth, no stale copies. */
  const errors = useMemo(() => validate(values), [values]);
  const errorCount = Object.keys(errors).length;

  /* Keep the summary honest as the visitor repairs fields: a strip still
     reading "4 fields need attention" after they fixed three is worse than
     no strip at all. */
  useEffect(() => {
    if (!submitAttempted) return;
    setNotice((prev) => {
      if (!prev || prev.tone !== "error") return prev;
      if (errorCount === 0) return null;
      const text = countMessage(errorCount);
      return prev.text === text ? prev : { tone: "error", text };
    });
  }, [errorCount, submitAttempted]);

  /** An error is only *shown* once the visitor has had a fair chance at it. */
  const visibleError = (name: FieldName) =>
    submitAttempted || touched[name] ? errors[name] : undefined;

  const setField = (name: FieldName) => (value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    /* Editing after a handoff means they are composing again. */
    if (status === "opened") {
      setStatus("idle");
      setNotice(null);
    }
  };

  const markTouched = (name: FieldName) => () =>
    setTouched((prev) => ({ ...prev, [name]: true }));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "preparing") return;

    setSubmitAttempted(true);

    const firstInvalid = ORDER.find((name) => errors[name]);
    if (firstInvalid) {
      setNotice({ tone: "error", text: countMessage(errorCount) });
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    setStatus("preparing");
    setNotice({
      tone: "info",
      text: "Composing the draft and handing it to your mail client…",
    });

    /* Navigate to the mailto: inside the click's own task, while the gesture
       is still live — deferring it is what gets these blocked. */
    window.location.href = buildMailtoHref(values);

    handoffTimer.current = window.setTimeout(() => {
      setStatus("opened");
      setNotice({
        tone: "success",
        text: "Draft handed over. Your mail client should have it open.",
      });
    }, 900);
  };

  const resetToDraft = () => {
    setStatus("idle");
    setNotice(null);
  };

  return (
    <div className="relative">
      {/* Browsers repaint autofilled fields with their own opaque yellow.
          Scoped to this form's controls, not a global override. */}
      <style>{`
        .contact-control:-webkit-autofill,
        .contact-control:-webkit-autofill:hover,
        .contact-control:-webkit-autofill:focus {
          -webkit-text-fill-color: var(--color-ink);
          -webkit-box-shadow: 0 0 0 100px rgba(255,255,255,0.94) inset;
          caret-color: var(--color-ink);
          transition: background-color 100000s ease-in-out 0s;
        }
        .contact-select { color-scheme: light; }
      `}</style>

      <form onSubmit={handleSubmit} noValidate className="relative">
        <div className="mb-7">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Compose a message
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-2">
            This form does not send anything by itself — there is no server
            behind it. Submitting opens your own mail client with the message
            pre-filled and addressed to{" "}
            <span className="font-mono text-[13px] text-violet-800">
              {identity.email}
            </span>
            . You press send.
          </p>
        </div>

        {/* Persistent live region: mounted at all times so announcements are
            not lost to a region that appears at the same moment as its text. */}
        <div role="status" aria-live="polite" className="mb-4 empty:mb-0">
          <AnimatePresence initial={false} mode="wait">
            {notice && (
              <motion.p
                key={notice.text}
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -6, height: 0 }}
                transition={{ duration: 0.32, ease: EASE.outExpo }}
                className={`flex items-start gap-2.5 overflow-hidden rounded-xl px-3.5 py-2.5 text-[13px] leading-snug ${
                  notice.tone === "error"
                    ? "bg-white/70 text-series-2 ring-1 ring-[rgba(194,65,12,0.28)]"
                    : notice.tone === "success"
                      ? "bg-white/70 text-ink-2 ring-1 ring-[rgba(14,159,110,0.32)]"
                      : "bg-white/70 text-violet-800 ring-1 ring-violet-200"
                }`}
              >
                {notice.tone === "error" ? (
                  <AlertIcon className="mt-[1px] h-4 w-4 shrink-0" />
                ) : notice.tone === "success" ? (
                  <CheckIcon className="mt-[1px] h-4 w-4 shrink-0 text-series-3" />
                ) : (
                  <span className="mt-[3px] h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400" />
                )}
                <span>{notice.text}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id={fieldId("name")}
            name="name"
            label="Your name"
            autoComplete="name"
            value={values.name}
            onChange={setField("name")}
            onBlur={markTouched("name")}
            error={visibleError("name")}
            hint="How should I address you?"
          />

          <TextField
            id={fieldId("email")}
            name="email"
            type="email"
            inputMode="email"
            label="Email address"
            autoComplete="email"
            value={values.email}
            onChange={setField("email")}
            onBlur={markTouched("email")}
            error={visibleError("email")}
            hint="Where the reply should land."
          />

          <div className="sm:col-span-2">
            <SelectField
              id={fieldId("topic")}
              name="topic"
              label="Topic"
              placeholder="Choose a topic"
              options={TOPICS}
              value={values.topic}
              onChange={setField("topic")}
              onBlur={markTouched("topic")}
              error={visibleError("topic")}
              hint="Used as the subject line of the draft."
            />
          </div>

          <div className="sm:col-span-2">
            <TextAreaField
              id={fieldId("message")}
              name="message"
              label="Message"
              value={values.message}
              onChange={setField("message")}
              onBlur={markTouched("message")}
              error={visibleError("message")}
              hint={`Up to ${MESSAGE_MAX.toLocaleString()} characters.`}
              maxLength={MESSAGE_MAX}
            />
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
          <SubmitButton status={status} />

          <p className="text-[12.5px] leading-snug text-ink-3 sm:max-w-[15rem]">
            Opens your mail client. Nothing leaves this page on its own.
          </p>
        </div>
      </form>

      {/* Post-handoff panel — the honest version of a "sent!" confirmation. */}
      <AnimatePresence initial={false}>
        {status === "opened" && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.45, ease: EASE.outExpo }}
            className="overflow-hidden"
          >
            {/* border, not ring: the wrapper above clips overflow for the
                height animation, and a ring is painted outside the box. */}
            <div className="mt-6 rounded-2xl border border-violet-200 bg-white/70 p-5 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-series-3/12 text-series-3 ring-1 ring-[rgba(14,159,110,0.35)]">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-ink">
                    Your draft is with your mail client
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                    If nothing opened — some browsers and webmail setups do not
                    register a mail handler — copy the address and paste the
                    message in manually.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <CopyEmailButton tone="plain" />
                    <button
                      type="button"
                      onClick={resetToDraft}
                      data-cursor="link"
                      className="text-sm font-medium text-violet-700 underline decoration-violet-300 underline-offset-4 transition-colors hover:text-violet-900 hover:decoration-violet-500"
                    >
                      Edit the message
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Submit button — three states on one fixed-size surface                    */
/* -------------------------------------------------------------------------- */

function SubmitButton({ status }: { status: Status }) {
  return (
    <button
      type="submit"
      disabled={status === "preparing"}
      data-cursor="link"
      className="relative h-[56px] w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 to-violet-500 text-[15px] font-medium text-white shadow-[0_16px_36px_-16px_rgba(109,40,217,0.95)] transition-shadow duration-300 hover:shadow-[0_20px_46px_-16px_rgba(168,85,247,1)] disabled:cursor-progress sm:w-[19rem]"
    >
      {/* Determinate-looking sweep while the handoff happens. */}
      <AnimatePresence>
        {status === "preparing" && (
          <motion.span
            aria-hidden
            className="absolute inset-y-0 left-0 w-full origin-left bg-white/22"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "linear" }}
          />
        )}
      </AnimatePresence>

      {/* Success wash. A gradient cannot tween, so it fades in over the top. */}
      <motion.span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(100deg, var(--color-series-3), var(--color-violet-600))",
        }}
        initial={false}
        animate={{ opacity: status === "opened" ? 1 : 0 }}
        transition={{ duration: 0.5, ease: EASE.outExpo }}
      />

      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={status}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: EASE.outExpo }}
          className="absolute inset-0 flex items-center justify-center gap-2.5 px-4"
        >
          {status === "idle" && (
            <>
              <span>Open in my mail client</span>
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}

          {status === "preparing" && (
            <>
              <motion.span
                aria-hidden
                className="block h-4 w-4 rounded-full border-2 border-white/35 border-t-white"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
              />
              <span>Composing draft…</span>
            </>
          )}

          {status === "opened" && (
            <>
              <motion.svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                className="h-[18px] w-[18px]"
              >
                <motion.path
                  d="m4.5 12.5 5 5 10-11"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: EASE.outExpo }}
                />
              </motion.svg>
              <span>Handed to your mail app</span>
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
