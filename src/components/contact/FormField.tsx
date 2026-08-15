"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { AlertIcon, ChevronDownIcon } from "./icons";

/**
 * The field system for the contact form.
 *
 * Three controls (input, textarea, select) share one shell so the ring, the
 * floating label and the message row stay in lockstep. All three are native
 * elements — a hand-rolled combobox would buy nothing here and cost keyboard
 * and mobile users a lot.
 */

/* Every ring state carries the SAME shadow shape (spread + drop). Framer can
   only interpolate box-shadow strings that share a structure — swapping to a
   one-shadow string mid-animation makes it jump. */
const RING = {
  idle: "0 0 0 1px rgba(196,165,246,0.60), 0 6px 20px -16px rgba(109,40,217,0.40)",
  focus: "0 0 0 2px rgba(124,58,237,0.95), 0 14px 34px -16px rgba(124,58,237,0.65)",
  error: "0 0 0 1.5px rgba(194,65,12,0.80), 0 8px 24px -16px rgba(194,65,12,0.45)",
  errorFocus: "0 0 0 2px rgba(194,65,12,1), 0 14px 34px -16px rgba(194,65,12,0.55)",
} as const;

const LABEL_SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.7 } as const;

/** Shared control classes. `outline-none` is safe here: the animated ring is
 *  the focus indicator, and it is always rendered. */
const CONTROL =
  "contact-control relative block w-full rounded-2xl bg-white/70 px-4 text-[15px] text-ink outline-none backdrop-blur-sm";

/**
 * Which node the control should point `aria-describedby` at. Only one of the
 * hint/error nodes is ever mounted, so the reference can never dangle.
 */
export function describeField(id: string, error?: string, hint?: string, extra?: string) {
  const ids = [
    error ? `${id}-error` : hint ? `${id}-hint` : null,
    extra ?? null,
  ].filter((v): v is string => Boolean(v));
  return ids.length ? ids.join(" ") : undefined;
}

type ShellProps = {
  id: string;
  label: string;
  /** Label sits in its raised position. */
  floated: boolean;
  focused: boolean;
  error?: string;
  hint?: string;
  /** Resting y of the label in px — a 60px input and a textarea differ. */
  labelRest: number;
  /** Right-aligned slot in the message row (the character counter). */
  footer?: ReactNode;
  children: ReactNode;
};

function FieldShell({
  id,
  label,
  floated,
  focused,
  error,
  hint,
  labelRest,
  footer,
  children,
}: ShellProps) {
  return (
    <div className="w-full">
      <div className="relative">
        {/* The ring lives on its own layer so the control keeps its own
            background and the glow can bleed outside the box. */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl"
          initial={false}
          animate={{
            boxShadow: error
              ? focused
                ? RING.errorFocus
                : RING.error
              : focused
                ? RING.focus
                : RING.idle,
          }}
          transition={{ duration: 0.3, ease: EASE.outExpo }}
        />

        {children}

        <motion.label
          htmlFor={id}
          /* pointer-events-none: the label overlays the control's own text
             area when it is resting, and swallowing clicks there would put
             the caret in the wrong place. */
          className="pointer-events-none absolute left-4 top-0 origin-left font-medium"
          style={{ fontSize: 15, lineHeight: "20px" }}
          initial={false}
          animate={{
            y: floated ? 9 : labelRest,
            scale: floated ? 0.78 : 1,
            color: error
              ? "var(--color-series-2)"
              : focused
                ? "var(--color-violet-700)"
                : "var(--color-ink-3)",
          }}
          transition={LABEL_SPRING}
        >
          {label}
        </motion.label>
      </div>

      <div className="mt-2 flex min-h-[18px] items-start justify-between gap-3 px-1">
        {/* Hint and error share one grid cell so they cross-fade in place.
            NOT AnimatePresence mode="wait": that delays the error's mount
            until the hint finishes leaving, and focus moves to the field the
            instant validation fails — so aria-describedby would point at an
            element that does not exist yet. */}
        <div className="grid flex-1">
          <AnimatePresence initial={false}>
            {error ? (
              <motion.p
                key="error"
                id={`${id}-error`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: EASE.outExpo }}
                className="flex items-start gap-1.5 [grid-area:1/1] text-[12.5px] leading-snug text-series-2"
              >
                <AlertIcon className="mt-[1px] h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </motion.p>
            ) : hint ? (
              <motion.p
                key="hint"
                id={`${id}-hint`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE.outExpo }}
                className="[grid-area:1/1] text-[12.5px] leading-snug text-ink-4"
              >
                {hint}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        {footer}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Text input                                                                */
/* -------------------------------------------------------------------------- */

type TextFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  type?: "text" | "email";
  autoComplete?: string;
  hint?: string;
  error?: string;
  inputMode?: "text" | "email";
};

export function TextField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  type = "text",
  autoComplete,
  hint,
  error,
  inputMode,
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <FieldShell
      id={id}
      label={label}
      floated={focused || value.length > 0}
      focused={focused}
      error={error}
      hint={hint}
      labelRest={20}
    >
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        inputMode={inputMode}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={describeField(id, error, hint)}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        className={`${CONTROL} h-[60px] pb-2 pt-6`}
      />
    </FieldShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Textarea                                                                  */
/* -------------------------------------------------------------------------- */

type TextAreaFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  hint?: string;
  error?: string;
  maxLength: number;
  /** Fraction of maxLength at which the counter starts warning. */
  warnAt?: number;
};

export function TextAreaField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  hint,
  error,
  maxLength,
  warnAt = 0.9,
}: TextAreaFieldProps) {
  const [focused, setFocused] = useState(false);
  const used = value.length;
  const atLimit = used >= maxLength;
  const warning = used >= maxLength * warnAt;

  return (
    <FieldShell
      id={id}
      label={label}
      floated={focused || used > 0}
      focused={focused}
      error={error}
      hint={hint}
      labelRest={22}
      footer={
        /* aria-hidden: this changes on every keystroke and the limit is
           already stated in the field hint, which screen readers do get. */
        <span
          aria-hidden
          className={`tabular shrink-0 font-mono text-[11px] transition-colors duration-300 ${
            atLimit
              ? "text-series-2"
              : warning
                ? "text-violet-700"
                : "text-ink-4"
          }`}
        >
          {used.toLocaleString()}/{maxLength.toLocaleString()}
        </span>
      }
    >
      <textarea
        id={id}
        name={name}
        value={value}
        rows={6}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describeField(id, error, hint)}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        className={`${CONTROL} min-h-[168px] resize-y pb-3 pt-7 leading-[1.65]`}
      />
    </FieldShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Select                                                                    */
/* -------------------------------------------------------------------------- */

type SelectFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  options: readonly string[];
  placeholder: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  hint?: string;
  error?: string;
};

export function SelectField({
  id,
  name,
  label,
  value,
  options,
  placeholder,
  onChange,
  onBlur,
  hint,
  error,
}: SelectFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <FieldShell
      id={id}
      label={label}
      /* A native select always renders its own text — including the
         placeholder option — so the label has nowhere to rest but the top. */
      floated
      focused={focused}
      error={error}
      hint={hint}
      labelRest={20}
    >
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describeField(id, error, hint)}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          className={`${CONTROL} contact-select h-[60px] cursor-pointer appearance-none pb-2 pr-11 pt-6 ${
            value ? "text-ink" : "text-ink-4"
          }`}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <ChevronDownIcon
          className={`pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-300 ${
            focused ? "text-violet-700" : "text-ink-4"
          }`}
        />
      </div>
    </FieldShell>
  );
}
