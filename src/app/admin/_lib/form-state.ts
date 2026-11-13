// The state a save action sends back to its form. Kept in its own small file
// because both the server actions and the browser-side forms import it.

// What a save action sends back to its form.
//   errors - a message per field name, shown next to that field
//   values - what was typed, so the form can show it again after an error
export type FormState = {
  errors: Record<string, string>;
  values: Record<string, string> | null;
};

export const EMPTY_STATE: FormState = { errors: {}, values: null };

// The profile form stays on its page after saving, so it also reports success.
export type ProfileState = FormState & { saved?: boolean };
