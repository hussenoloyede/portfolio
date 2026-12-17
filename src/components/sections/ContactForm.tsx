"use client";

// The contact form. "use client" because it reacts in the browser: it shows
// errors next to the fields, "Sending…" on the button and a thank-you line.
//
// useActionState connects the form to a Server Action. It gives back the last
// answer from the server (state), the function to put in <form action>, and
// whether a send is in progress (pending).

import { useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/contact-actions";
import styles from "./ContactForm.module.css";

const START: ContactState = { errors: {}, values: null };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, START);

  // React empties the form after each send. When the server refused it, what
  // was typed comes back in state.values, so nobody has to type it again.
  const typed = (name: string) => state.values?.[name] ?? "";

  return (
    <form action={action} className={`card rv ${styles.form}`} aria-label="Send me a message">
      <div className={styles.pair}>
        <Field label="Name" error={state.errors.name}>
          <input name="name" type="text" autoComplete="name" required maxLength={100} defaultValue={typed("name")} aria-invalid={Boolean(state.errors.name)} className={styles.input} />
        </Field>
        <Field label="Email" error={state.errors.email}>
          <input name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={typed("email")} aria-invalid={Boolean(state.errors.email)} className={styles.input} />
        </Field>
      </div>

      <Field label="Message" error={state.errors.message}>
        {/* data-lenis-prevent: the mouse wheel scrolls a long message, not the page. */}
        <textarea name="message" rows={5} required maxLength={2000} defaultValue={typed("message")} aria-invalid={Boolean(state.errors.message)} className={styles.input} data-lenis-prevent />
      </Field>

      {/* A trap for spam bots. People never see this field, but bots that fill
          in everything do, and the server then ignores the message. */}
      <div className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={styles.send}>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
        {/* role="status" makes screen readers read the result out loud. */}
        <p role="status" className={state.errors.form ? styles.error : styles.note}>
          {state.errors.form ?? (state.sent ? "Thanks, I got your message." : "I only use your email to reply to you.")}
        </p>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        {children}
      </label>
      {/* Outside the label, so it isn't read out as part of the field's name. */}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
