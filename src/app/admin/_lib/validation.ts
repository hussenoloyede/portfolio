// Server-side validation for the admin forms: small Zod building blocks, so
// every form checks its input the same way.
//
// Zod describes what valid input looks like and turns the raw strings from
// a form into typed values, like data annotations plus model binding in .NET.

import { z } from "zod";
import type { FormState } from "./form-state";

// All the text fields of a submitted form as a plain object. Files are skipped.
export function textValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

// Runs a schema over the form. Returns the typed data, or a FormState with
// one message per field.
export function validate<T>(schema: z.ZodType<T>, formData: FormData): { data: T } | { state: FormState } {
  const values = textValues(formData);
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message; // keep the first message for each field
  }
  return { state: { errors, values } };
}

export function fail(formData: FormData, errors: Record<string, string>): FormState {
  return { errors, values: textValues(formData) };
}

// ---- building blocks ----

export const required = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} is needed.`).max(max, `${label} is too long (${max} characters at most).`);

// Empty input becomes null.
export const optional = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, `Too long (${max} characters at most).`)
    .transform((value) => value || null);

function isWebLink(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const optionalLink = z
  .string()
  .trim()
  .refine((value) => value === "" || isWebLink(value), "Enter a full link, starting with https://")
  .transform((value) => value || null);

export const year = (label: string) =>
  z.coerce.number({ error: `${label} must be a year, like 2026.` }).int().min(1980, "That year looks too early.").max(2100, "That year looks too late.");

export const optionalYear = z
  .string()
  .trim()
  .refine((value) => value === "" || (/^\d{4}$/.test(value) && Number(value) >= 1980 && Number(value) <= 2100), "Enter a year, like 2026, or leave it empty.")
  .transform((value) => (value ? Number(value) : null));

// "" -> null, "1".."12" -> the number
export const optionalMonth = z
  .string()
  .refine((value) => value === "" || (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 12), "Pick a month.")
  .transform((value) => (value ? Number(value) : null));

export const optionalWholeNumber = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{1,9}$/.test(value), "Enter a whole number, or leave it empty.")
  .transform((value) => (value ? Number(value) : null));

// A checkbox sends "on" when ticked and nothing when not.
export const checkbox = z
  .string()
  .optional()
  .transform((value) => value === "on");

// A textarea with one item per line -> string[]
export const lines = (maxItems: number, maxLength = 200) =>
  z
    .string()
    .transform((value) =>
      value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .refine((items) => items.length <= maxItems, `${maxItems} lines at most.`)
    .refine((items) => items.every((item) => item.length <= maxLength), `Each line can be ${maxLength} characters at most.`);

// "Wireframing, Prototyping" -> ["Wireframing", "Prototyping"]
export const commaList = (maxItems: number) =>
  z
    .string()
    .transform((value) =>
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    )
    .refine((items) => items.length <= maxItems, `${maxItems} items at most.`);

// Lines written as "Label: value" -> [{ label, value }]
export const labelledLines = (maxItems: number) =>
  z
    .string()
    .transform((value) =>
      value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .refine((items) => items.every((item) => /^[^:]+:.+$/.test(item)), 'Write each line as "Label: value".')
    .refine((items) => items.length <= maxItems, `${maxItems} lines at most.`)
    .transform((items) =>
      items.map((item) => {
        const colon = item.indexOf(":");
        return { label: item.slice(0, colon).trim(), value: item.slice(colon + 1).trim() };
      }),
    );
