"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { profile } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { IMAGES } from "@/lib/uploads";
import { resolveFile } from "../../_lib/files";
import type { ProfileState } from "../../_lib/form-state";
import { checkbox, fail, labelledLines, lines, optional, optionalLink, required, validate } from "../../_lib/validation";

const schema = z.object({
  name: required("Your name", 80),
  firstName: required("Your first name", 40),
  initials: required("Your initials", 3),
  role: required("Your role", 60),
  tagline: required("The line under your role", 160),
  summary: required("The bio", 2000),
  quote: optional(200),
  lookingFor: optional(120),
  quickFacts: labelledLines(8),
  githubUrl: optionalLink,
  linkedinUrl: optionalLink,
  email: optional(120).refine((value) => value === null || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), "That doesn't look like an email address."),
  phone: optional(40),
  showEmail: checkbox,
  showPhone: checkbox,
  idFields: labelledLines(3),
  idFacts: lines(6, 90),
});

// Unlike the other forms this one stays on the page after saving, so its
// state carries a "saved" flag for the green message.
export async function saveProfile(_previous: ProfileState, formData: FormData): Promise<ProfileState> {
  await requireAdmin();

  const checked = validate(schema, formData);
  if ("state" in checked) return checked.state;

  const [existing] = await db.select().from(profile).where(eq(profile.id, 1));
  if (!existing) return fail(formData, { form: "The profile row is missing. Run: npm run db:seed" });

  const resume = await resolveFile({ formData, field: "resume", current: existing.resumeUrl, folder: "resume", allowed: ["pdf"] });
  if ("error" in resume) return fail(formData, { resume: resume.error });

  const portrait = await resolveFile({ formData, field: "portrait", current: existing.portraitUrl, folder: "portrait", allowed: IMAGES });
  if ("error" in portrait) return fail(formData, { portrait: portrait.error });

  await db
    .update(profile)
    .set({ ...checked.data, resumeUrl: resume.url, portraitUrl: portrait.url })
    .where(eq(profile.id, 1));

  updateTag(CONTENT_TAG);
  return { errors: {}, values: null, saved: true };
}
