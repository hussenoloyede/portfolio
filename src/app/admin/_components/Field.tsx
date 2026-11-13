// A label, its control, an optional hint and an optional error message.
// Wrapping the control in <label> ties the two together for screen readers.

type Props = {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
};

export function Field({ label, hint, error, children }: Props) {
  return (
    <label className="a-field">
      <span className="a-label">{label}</span>
      {children}
      {hint && <span className="a-hint">{hint}</span>}
      {error && (
        <span className="a-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
