import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { ItemList } from "../../_components/ItemList";

export default async function ProjectsPage() {
  await requireAdmin();
  const rows = await db.select().from(projects).orderBy(asc(projects.position));

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Projects</h1>
          <p className="a-lead">The panels in the Projects gallery, left to right in this order. The first one is open when the page loads.</p>
        </div>
        <Link href="/admin/projects/new" className="a-btn">
          Add a project
        </Link>
      </div>
      <ItemList
        kind="projects"
        sortable
        emptyText="No projects yet."
        rows={rows.map((row) => ({
          id: row.id,
          title: row.title,
          subtitle: `${row.status} · ${row.tech.length} tools · ${row.screenshots.length === 0 ? "no screenshot" : `${row.screenshots.length} screenshot${row.screenshots.length === 1 ? "" : "s"}`}`,
          visible: row.visible,
          thumb: { imageUrl: row.screenshots[0] ?? null, text: "" },
        }))}
      />
    </>
  );
}
