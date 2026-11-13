"use client";

// The Save button. useFormStatus reports whether the form around it is being
// submitted, so the button can show that and refuse a second click.

import { useFormStatus } from "react-dom";

export function SubmitButton({ children = "Save" }: { children?: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="a-btn" disabled={pending}>
      {pending ? "Saving…" : children}
    </button>
  );
}
