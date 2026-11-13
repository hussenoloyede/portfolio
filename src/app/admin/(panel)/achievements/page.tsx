import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { achievements } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { ItemList } from "../../_components/ItemList";

export default async function AchievementsPage() {
  await requireAdmin();
  const rows = await db.select().from(achievements).orderBy(asc(achievements.position));

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Proud moments</h1>
          <p className="a-lead">Competitions, awards and milestones. Each can carry a picture and a certificate.</p>
        </div>
        <Link href="/admin/achievements/new" className="a-btn">
          Add a proud moment
        </Link>
      </div>
      <ItemList
        kind="achievements"
        sortable
        emptyText="Nothing here yet. The site shows an honest empty line until you add one."
        rows={rows.map((row) => ({
          id: row.id,
          title: row.label,
          subtitle: row.caption,
          visible: row.visible,
          thumb: { imageUrl: row.imageUrl, text: row.number === null ? "" : String(row.number) },
        }))}
      />
    </>
  );
}
