import Link from "next/link";
import { asc, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { timeline } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { formatMonth } from "@/lib/content";
import { ItemList } from "../../_components/ItemList";

export default async function TimelinePage() {
  await requireAdmin();
  // The same order the site uses: oldest first, by start year then start month.
  // An entry with no month counts as the start of its year.
  const rows = await db.select().from(timeline).orderBy(asc(timeline.startYear), sql`coalesce(${timeline.startMonth}, 0)`);

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Education and experience</h1>
          <p className="a-lead">
            One path, oldest first. There are no arrows here: an entry takes its place by its start date, so a new one from 2023 lands beside the other 2023 entries.
          </p>
        </div>
        <Link href="/admin/timeline/new" className="a-btn">
          Add an entry
        </Link>
      </div>
      <ItemList
        kind="timeline"
        sortable={false}
        emptyText="No entries yet."
        rows={rows.map((row) => ({
          id: row.id,
          title: row.title,
          subtitle: `${row.kind} · ${row.place} · from ${formatMonth(row.startYear, row.startMonth)}`,
          visible: row.visible,
          thumb: { imageUrl: null, text: String(row.startYear) },
        }))}
      />
    </>
  );
}
