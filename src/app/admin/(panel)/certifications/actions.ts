"use server";

import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { certifications } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { IMAGES_AND_PDF } from "@/lib/uploads";
import { resolveFile } from "../../_lib/files";
import type { FormState } from "../../_lib/form-state";
import { fail, optionalLink, optionalMonth, required, validate, year } from "../../_lib/validation";

const schema = z.object({
  title: required("The title"),
  issuer: required("The issuer"),
  issuedYear: year("The year"),
  issuedMonth: optionalMonth,
  credentialUrl: optionalLink,
});

// id is null for a new certificate. The first two arguments are filled in
// by .bind() and by React; the form's fields arrive in formData.
export async function saveCertification(id: number | null, _previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  // 1. Check the text fields.
  const checked = validate(schema, formData);
  if ("state" in checked) return checked.state;

  const [existing] = id === null ? [] : await db.select().from(certifications).where(eq(certifications.id, id));
  if (id !== null && !existing) return fail(formData, { form: "That certificate no longer exists." });

  // 2. Check and store the file, only once the text is known to be fine.
  const file = await resolveFile({
    formData,
    field: "file",
    current: existing?.fileUrl ?? null,
    folder: "certificates",
    allowed: IMAGES_AND_PDF,
  });
  if ("error" in file) return fail(formData, { file: file.error });

  // 3. Save the row.
  const values = { ...checked.data, fileUrl: file.url };
  if (existing) {
    await db.update(certifications).set(values).where(eq(certifications.id, existing.id));
  } else {
    // A new entry goes to the end of the list.
    const [last] = await db.select({ value: max(certifications.position) }).from(certifications);
    await db.insert(certifications).values({ ...values, position: (last?.value ?? -1) + 1 });
  }

  // 4. Throw away the cached public page, then go back to the list.
  updateTag(CONTENT_TAG);
  redirect("/admin/certifications");
}
