"use server";

// Receives the contact form. A Server Action is a public address that anyone
// can call, so everything is checked again here even though the browser
// already checked it. This is the only action without requireAdmin(): its
// visitors are not signed in, and all it can do is add one message.

import { count, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { messages } from "@/db/schema";
import type { FormState } from "./admin/_lib/form-state";
import { fail, required, validate } from "./admin/_lib/validation";

export type ContactState = FormState & { sent?: boolean };

const schema = z.object({
  name: required("Your name", 100),
  email: required("Your email", 200).pipe(z.email("Enter a full email address, like name@example.com.")),
  message: required("A message", 2000),
});

// The most messages accepted in an hour, from everyone together. It stops a
// script from filling the database, and needs no record of who visited.
const MAX_PER_HOUR = 20;

const SENT: ContactState = { errors: {}, values: null, sent: true };

export async function sendMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  // The hidden "website" field was filled in, so this is a bot. Answer as if
  // it worked, so the bot has no reason to try another way.
  if (formData.get("website")) return SENT;

  const checked = validate(schema, formData);
  if ("state" in checked) return checked.state;

  try {
    const [recent] = await db
      .select({ value: count() })
      .from(messages)
      .where(gt(messages.createdAt, sql`now() - interval '1 hour'`));
    if (recent.value >= MAX_PER_HOUR) {
      return fail(formData, { form: "The inbox is busy right now. Please try again in an hour, or use one of the links." });
    }

    await db.insert(messages).values(checked.data);
  } catch (error) {
    console.error("Contact form: the message was not saved", error);
    return fail(formData, { form: "Your message was not sent. Please try again, or use one of the links." });
  }

  return SENT;
}
