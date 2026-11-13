"use server";

// Searches the logo library for the "find a logo" box in the skill form.

import { ilike, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { logoCatalogue } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

export type LogoResult = { id: string; name: string; svg: string };

export async function searchLogos(query: string): Promise<LogoResult[]> {
  await requireAdmin();

  const term = String(query).trim().toLowerCase().slice(0, 40);
  if (term.length < 2) return [];

  // % and _ mean "anything" in a LIKE pattern, so they are escaped in what was typed.
  const safe = term.replace(/[\\%_]/g, (char) => `\\${char}`);

  return db
    .select({ id: logoCatalogue.id, name: logoCatalogue.name, svg: logoCatalogue.svg })
    .from(logoCatalogue)
    .where(ilike(logoCatalogue.keywords, `%${safe}%`))
    // Names that start with the search come first, then shorter names.
    .orderBy(sql`(${logoCatalogue.keywords} ILIKE ${safe + "%"}) DESC`, sql`length(${logoCatalogue.name})`)
    .limit(12);
}
