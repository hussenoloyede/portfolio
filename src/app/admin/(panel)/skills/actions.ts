"use server";

import { and, eq, gte, max, ne, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { LINE_ICON_NAMES } from "@/components/ui/TechLogo";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { logoCatalogue, projects, skills } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { deleteFile, saveFile } from "@/lib/storage";
import { IMAGES, checkUpload, cleanName, hasFile } from "@/lib/uploads";
import type { FormState } from "../../_lib/form-state";
import { fail, required, validate } from "../../_lib/validation";

const schema = z.object({
  name: required("The name", 60),
  symbol: required("The symbol", 3),
  family: required("The family", 40),
  // What the logo picker decided: "keep", "none", "catalogue:<id>" or "icon:<name>".
  logoChoice: z.string().max(120),
});

export async function saveSkill(id: number | null, _previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const checked = validate(schema, formData);
  if ("state" in checked) return checked.state;
  const { name, symbol, family, logoChoice } = checked.data;

  const [existing] = id === null ? [] : await db.select().from(skills).where(eq(skills.id, id));
  if (id !== null && !existing) return fail(formData, { form: "That skill no longer exists." });

  // Two skills with the same name would confuse the project tech lists.
  const [clash] = await db
    .select({ id: skills.id })
    .from(skills)
    .where(and(sql`lower(${skills.name}) = ${name.toLowerCase()}`, ne(skills.id, existing?.id ?? 0)));
  if (clash) return fail(formData, { name: "There is already a skill with this name." });

  // ---- the logo ----
  let logoUrl = existing?.logoUrl ?? null;
  let icon = existing?.icon ?? null;
  const upload = formData.get("logoFile");

  if (hasFile(upload)) {
    // 1. My own image file.
    const file = await checkUpload(upload, IMAGES);
    if ("error" in file) return fail(formData, { logoFile: file.error });
    await deleteFile(logoUrl);
    logoUrl = await saveFile("logos", file.name, file.bytes, file.contentType);
    icon = null;
  } else if (logoChoice.startsWith("catalogue:")) {
    // 2. A logo picked from the library: copy its SVG into file storage.
    const [logo] = await db.select().from(logoCatalogue).where(eq(logoCatalogue.id, logoChoice.slice("catalogue:".length)));
    if (!logo) return fail(formData, { logoChoice: "That logo is no longer in the library. Search again." });
    await deleteFile(logoUrl);
    logoUrl = await saveFile("logos", `${cleanName(logo.name)}.svg`, new TextEncoder().encode(logo.svg), "image/svg+xml");
    icon = null;
  } else if (logoChoice.startsWith("icon:")) {
    // 3. One of the line icons drawn in TechLogo.tsx.
    const chosen = logoChoice.slice("icon:".length);
    if (!LINE_ICON_NAMES.includes(chosen)) return fail(formData, { logoChoice: "Pick one of the listed line icons." });
    await deleteFile(logoUrl);
    logoUrl = null;
    icon = chosen;
  } else if (logoChoice === "none") {
    // 4. No picture: the tile's two-letter symbol is shown instead.
    await deleteFile(logoUrl);
    logoUrl = null;
    icon = null;
  }
  // Anything else ("keep") leaves the logo as it is.

  const values = { name, symbol, family, logoUrl, icon };

  if (existing) {
    await db.update(skills).set(values).where(eq(skills.id, existing.id));

    // A renamed skill is renamed inside every project's tech list too.
    if (existing.name !== name) {
      const using = await db.select({ id: projects.id, tech: projects.tech }).from(projects);
      for (const project of using) {
        if (!project.tech.includes(existing.name)) continue;
        const tech = project.tech.map((item) => (item === existing.name ? name : item));
        await db.update(projects).set({ tech }).where(eq(projects.id, project.id));
      }
    }
  } else {
    // A new skill goes straight after the last skill of its family, so the
    // family stays together in the table. A brand new family goes at the end.
    const [inFamily] = await db.select({ value: max(skills.position) }).from(skills).where(eq(skills.family, family));
    const [last] = await db.select({ value: max(skills.position) }).from(skills);
    const position = (inFamily?.value ?? last?.value ?? -1) + 1;

    // Make room: everything from that spot onwards moves down one.
    await db
      .update(skills)
      .set({ position: sql`${skills.position} + 1` })
      .where(gte(skills.position, position));
    await db.insert(skills).values({ ...values, position });
  }

  updateTag(CONTENT_TAG);
  redirect("/admin/skills");
}
