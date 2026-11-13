import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { certifications } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { formatMonth } from "@/lib/content";
import { ItemList } from "../../_components/ItemList";

export default async function CertificationsPage() {
  await requireAdmin();
  const rows = await db.select().from(certifications).orderBy(asc(certifications.position));

  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-title">Certifications</h1>
          <p className="a-lead">Shown on the site in this order. Use the arrows to rearrange.</p>
        </div>
        <Link href="/admin/certifications/new" className="a-btn">
          Add a certificate
        </Link>
      </div>
      <ItemList
        kind="certifications"
        sortable
        emptyText="No certificates yet. The site shows an honest empty line until you add one."
        rows={rows.map((row) => ({
          id: row.id,
          title: row.title,
          subtitle: `${row.issuer} · ${formatMonth(row.issuedYear, row.issuedMonth)}${row.fileUrl ? " · file attached" : ""}`,
          visible: row.visible,
        }))}
      />
    </>
  );
}
