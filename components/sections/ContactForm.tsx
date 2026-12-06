"use client";

import { useActionState, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { sendContact } from "@/app/actions/contact";
import { TOPICS, fieldErrors, readForm, type ContactField, type ContactState } from "@/lib/contact";
import { Magnetic } from "@/components/ui/Magnetic";
import { useToast } from "@/components/ui/Toast";

type Schema = (typeof import("@/lib/contact-schema"))["contactSchema"];

const initialState: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initialState);
  const [clientErrors, setClientErrors] = useState<ContactState["errors"]>(undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const schema = useRef<Schema | null>(null);
  const toast = useToast();

  // Server errors replace client ones after each submission.
  const errors = clientErrors ?? state.errors ?? {};

  useEffect(() => {
    if (state.status === "success") toast("Message sent");
  }, [state, toast]);

  // Client-side Zod loads when the form gets close (or focused), not on page
  // load. If someone submits before it arrives, the Server Action's Zod check
  // still validates and returns the same inline errors.
  const loadSchema = useCallback(() => {
    if (!schema.current) {
      import("@/lib/contact-schema").then((m) => {
        schema.current = m.contactSchema;
      });
    }
  }, []);

  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          loadSchema();
          io.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadSchema]);

  /** Field errors from the client schema, or null if it hasn't loaded yet. */
  const validate = (form: HTMLFormElement): Partial<Record<ContactField, string>> | null => {
    if (!schema.current) return null;
    const result = schema.current.safeParse(readForm(new FormData(form)));
    return result.success ? {} : fieldErrors(result.error);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const errs = validate(e.currentTarget);
    if (errs && Object.keys(errs).length) {
      e.preventDefault();
      setClientErrors(errs);
      const first = Object.keys(errs)[0];
      if (first) e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setClientErrors(undefined);
  };

  // Clear a field's error as soon as it's edited into a valid state.
  const onChange = (e: FormEvent<HTMLFormElement>) => {
    const field = (e.target as HTMLInputElement).name as ContactField;
    if (!errors[field]) return;
    const next = validate(e.currentTarget);
    if (next && !next[field]) setClientErrors({ ...errors, [field]: undefined });
  };

  if (state.status === "success") {
    return (
      <div role="status" aria-live="polite" className="card flex min-h-[320px] flex-col justify-end p-8">
        <p className="text-mono-sm mb-4 text-accent-text">Message sent</p>
        <p className="text-display-md">Thanks, I&rsquo;ll reply within 2 working days.</p>
      </div>
    );
  }

  const v = state.values ?? {};

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={onSubmit}
      onChange={onChange}
      onFocus={loadSchema}
      noValidate
      className="flex flex-col gap-6"
      aria-describedby="form-status"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" name="name" error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            defaultValue={v.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="field"
          />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={v.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="field"
          />
        </Field>
      </div>

      <Field label="What’s this about?" name="topic" error={errors.topic}>
        <select
          id="topic"
          name="topic"
          required
          defaultValue={v.topic ?? ""}
          aria-invalid={errors.topic ? true : undefined}
          aria-describedby={errors.topic ? "topic-error" : undefined}
          className="field"
        >
          <option value="" disabled>
            Choose one
          </option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Message" name="message" error={errors.message} hint="At least 20 characters.">
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          minLength={20}
          defaultValue={v.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "message-error message-hint" : "message-hint"}
          className="field min-h-[160px] resize-y"
        />
      </Field>

      {/* Honeypot: hidden from people and assistive tech, left in the DOM for bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
        <Magnetic className="flex sm:inline-flex">
          <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
            {pending ? "Sending…" : "Send message"}
          </button>
        </Magnetic>
        <p id="form-status" role="status" aria-live="polite" className="text-sm text-accent-text">
          {state.status === "error" && state.message ? state.message : null}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-mono-sm text-muted">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${name}-hint`} className="text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className="text-[13px] text-accent-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
