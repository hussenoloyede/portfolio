"use server";

import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { achievements } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { IMAGES, IMAGES_AND_PDF } from "@/lib/uploads";
import { resolveFile } from "../../_lib/files";
import type { FormState } from "../../_lib/form-state";
import { fail, optional, optionalWholeNumber, required, validate } from "../../_lib/validation";

const schema = z.object({
  label: required("The title"),
  caption: required("The short line", 80),
  detail: optional(400).transform((value) => value ?? ""),
  number: optionalWholeNumber,
});

export async function saveAchievement(id: number | null, _previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const checked = validate(schema, formData);
  if ("state" in checked) return checked.state;

  const [existing] = id === null ? [] : await db.select().from(achievements).where(eq(achievements.id, id));
  if (id !== null && !existing) return fail(formData, { form: "That entry no longer exists." });

  // A picture of the moment, and separately a certificate or other proof.
  const image = await resolveFile({ formData, field: "image", current: existing?.imageUrl ?? null, folder: "achievements", allowed: IMAGES });
  if ("error" in image) return fail(formData, { image: image.error });

  const file = await resolveFile({ formData, field: "file", current: existing?.fileUrl ?? null, folder: "achievements", allowed: IMAGES_AND_PDF });
  if ("error" in file) return fail(formData, { file: file.error });

  const values = { ...checked.data, imageUrl: image.url, fileUrl: file.url };
  if (existing) {
    await db.update(achievements).set(values).where(eq(achievements.id, existing.id));
  } else {
    const [last] = await db.select({ value: max(achievements.position) }).from(achievements);
    await db.insert(achievements).values({ ...values, position: (last?.value ?? -1) + 1 });
  }

  updateTag(CONTENT_TAG);
  redirect("/admin/achievements");
}
