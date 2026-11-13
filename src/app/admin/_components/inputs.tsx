// The form controls the admin forms are built from. Each one:
//   - shows the value that was just typed if the save failed (state.values),
//     otherwise the value stored in the database
//   - shows its own error message from the server (state.errors)
//
// React clears a form after its action runs. Handing the typed values back
// as defaultValue is what keeps them on screen when there is an error to fix.

import type { FormState } from "../_lib/form-state";
import { Field } from "./Field";

type Stored = string | number | null | undefined;

function shown(state: FormState, name: string, stored: Stored): string {
  return state.values?.[name] ?? (stored === null || stored === undefined ? "" : String(stored));
}

type Common = {
  state: FormState;
  name: string;
  label: string;
  stored?: Stored;
  hint?: string;
};

export function TextInput({ state, name, label, stored, hint, ...rest }: Common & { placeholder?: string; inputMode?: "numeric" | "url" | "email" | "tel" }) {
  return (
    <Field label={label} hint={hint} error={state.errors[name]}>
      <input type="text" name={name} className="a-input" defaultValue={shown(state, name, stored)} aria-invalid={Boolean(state.errors[name])} {...rest} />
    </Field>
  );
}

export function TextArea({ state, name, label, stored, hint, rows = 4 }: Common & { rows?: number }) {
  return (
    <Field label={label} hint={hint} error={state.errors[name]}>
      <textarea name={name} rows={rows} className="a-textarea" defaultValue={shown(state, name, stored)} aria-invalid={Boolean(state.errors[name])} />
    </Field>
  );
}

export function Select({ state, name, label, stored, hint, options }: Common & { options: { value: string; label: string }[] }) {
  const value = shown(state, name, stored);
  return (
    <Field label={label} hint={hint} error={state.errors[name]}>
      {/* The key makes React build a fresh <select> when the value to show
          changes. Without it, a select snaps back to its first option after a
          refused save, because a new defaultValue is ignored by a select that
          is already on the page. */}
      <select key={value} name={name} className="a-select" defaultValue={value} aria-invalid={Boolean(state.errors[name])}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ state, name, label, stored }: { state: FormState; name: string; label: string; stored: boolean }) {
  // After a failed save, a ticked box is present in state.values and an unticked one is absent.
  const checked = state.values ? state.values[name] === "on" : stored;
  return (
    <label className="a-check">
      <input type="checkbox" name={name} defaultChecked={checked} /> {label}
    </label>
  );
}

export const MONTH_OPTIONS = [
  { value: "", label: "(no month)" },
  ...["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map(
    (label, index) => ({ value: String(index + 1), label }),
  ),
];

// The red box at the top of a form when the save was refused.
export function FormProblems({ state }: { state: FormState }) {
  const count = Object.keys(state.errors).length;
  if (count === 0) return null;
  return (
    <p className="a-banner" role="alert">
      {state.errors.form ?? `Not saved yet. ${count === 1 ? "One field needs" : `${count} fields need`} fixing below.`}
    </p>
  );
}
