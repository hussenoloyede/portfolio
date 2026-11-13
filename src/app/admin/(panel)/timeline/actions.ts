"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { timeline } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import type { FormState } from "../../_lib/form-state";
import { checkbox, commaList, fail, optionalMonth, optionalYear, required, validate, year } from "../../_lib/validation";

const schema = z
  .object({
    kind: z.enum(["Education", "Experience"], { error: "Pick Education or Experience." }),
    title: required("The title"),
    place: required("The place"),
    startYear: year("The start year"),
    startMonth: optionalMonth,
    endYear: optionalYear,
    endMonth: optionalMonth,
    isCurrent: checkbox,
    tags: commaList(6),
  })
  // Rules that involve more than one field.
  .refine((entry) => entry.endYear === null || entry.endYear >= entry.startYear, {
    path: ["endYear"],
    message: "The end year can't be before the start year.",
  });

export async function saveTimelineEntry(id: number | null, _previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const checked = validate(schema, formData);
  if ("state" in checked) return checked.state;

  // "Still going" wins over any end date that was also typed.
  const values = checked.data.isCurrent ? { ...checked.data, endYear: null, endMonth: null } : checked.data;

  if (id === null) {
    await db.insert(timeline).values(values);
  } else {
    const updated = await db.update(timeline).set(values).where(eq(timeline.id, id)).returning({ id: timeline.id });
    if (updated.length === 0) return fail(formData, { form: "That entry no longer exists." });
  }

  updateTag(CONTENT_TAG);
  redirect("/admin/timeline");
}
