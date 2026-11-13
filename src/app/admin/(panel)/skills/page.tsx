import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { skills } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { ItemList } from "../../_components/ItemList";

export default async function SkillsPage() {
  await requireAdmin();
  const rows = await db.select().from(skills).orderBy(asc(skills.position));

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Skills</h1>
          <p className="a-lead">
            The tiles in the Stack table, in this order. Tiles are shaded by family. A new skill is placed after the last skill of its family, and the arrows move it from there.
          </p>
        </div>
        <Link href="/admin/skills/new" className="a-btn">
          Add a skill
        </Link>
      </div>
      <ItemList
        kind="skills"
        sortable
        emptyText="No skills yet."
        rows={rows.map((row) => ({
          id: row.id,
          title: row.name,
          subtitle: `${row.family} · symbol ${row.symbol}${row.icon ? ` · line icon "${row.icon}"` : row.logoUrl ? "" : " · no picture"}`,
          visible: row.visible,
          thumb: { imageUrl: row.logoUrl, text: row.symbol },
        }))}
      />
    </>
  );
}
