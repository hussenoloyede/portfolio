"use server";

import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { deleteFile, saveFile } from "@/lib/storage";
import { IMAGES, MAX_BYTES, checkUpload, hasFile } from "@/lib/uploads";
import type { FormState } from "../../_lib/form-state";
import { commaList, lines, optional, optionalLink, required, validate } from "../../_lib/validation";

const MAX_SCREENSHOTS = 6;

const schema = z.object({
  title: required("The title", 80),
  kicker: required("The small line", 80),
  status: z.enum(["Live", "In progress"], { error: "Pick a status." }),
  description: required("The description", 600),
  note: optional(300),
  features: lines(8, 120),
  techOther: commaList(12),
  codeUrl: optionalLink,
  liveUrl: optionalLink,
});

// "Teduh Claims" -> "teduh-claims". Used in the page's HTML ids.
function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "project"
  );
}

export async function saveProject(id: number | null, _previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  // The ticked tech boxes all share the name "tech", so they are read as a list.
  const ticked = formData.getAll("tech").filter((value): value is string => typeof value === "string");

  // Hands the form back with a message, remembering which boxes were ticked.
  const refuse = (state: FormState): FormState => ({ ...state, values: { ...state.values, tech: ticked.join("\n") } });

  const checked = validate(schema, formData);
  if ("state" in checked) return refuse(checked.state);
  const { techOther, ...fields } = checked.data;

  const [existing] = id === null ? [] : await db.select().from(projects).where(eq(projects.id, id));
  if (id !== null && !existing) return refuse({ errors: { form: "That project no longer exists." }, values: {} });

  // Ticked skills first, then any extra tools typed by hand, without repeats.
  const tech = [...new Set([...ticked, ...techOther])].slice(0, 24);

  // ---- screenshots: drop the ones ticked for removal, then add the new files ----
  const removing = new Set(formData.getAll("removeScreenshot"));
  const kept = (existing?.screenshots ?? []).filter((url) => !removing.has(url));
  const uploads = formData.getAll("screenshots").filter(hasFile);

  if (kept.length + uploads.length > MAX_SCREENSHOTS) {
    return refuse({ errors: { screenshots: `A project can have ${MAX_SCREENSHOTS} screenshots at most.` }, values: {} });
  }
  if (uploads.reduce((total, file) => total + file.size, 0) > MAX_BYTES) {
    return refuse({ errors: { screenshots: "Together these files are over 4 MB. Add them one or two at a time." }, values: {} });
  }

  // Check every new file before storing any, so one bad file stores nothing.
  const checkedFiles = [];
  for (const upload of uploads) {
    const file = await checkUpload(upload, IMAGES);
    if ("error" in file) return refuse({ errors: { screenshots: `${upload.name}: ${file.error}` }, values: {} });
    checkedFiles.push(file);
  }

  const added = [];
  for (const file of checkedFiles) {
    added.push(await saveFile("screenshots", file.name, file.bytes, file.contentType));
  }
  for (const url of existing?.screenshots ?? []) {
    if (removing.has(url)) await deleteFile(url);
  }

  const values = { ...fields, tech, screenshots: [...kept, ...added] };

  if (existing) {
    await db.update(projects).set(values).where(eq(projects.id, existing.id));
  } else {
    // A unique slug: "my-app", then "my-app-2" if that is taken.
    const taken = new Set((await db.select({ slug: projects.slug }).from(projects)).map((row) => row.slug));
    const base = slugify(fields.title);
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

    const [last] = await db.select({ value: max(projects.position) }).from(projects);
    await db.insert(projects).values({ ...values, slug, position: (last?.value ?? -1) + 1 });
  }

  updateTag(CONTENT_TAG);
  redirect("/admin/projects");
}
