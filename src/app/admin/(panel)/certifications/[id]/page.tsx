// One page for both adding and editing: /admin/certifications/new opens an
// empty form, /admin/certifications/7 opens certificate 7.

import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db/client";
import { certifications } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { CertificationForm } from "../CertificationForm";

type Props = { params: Promise<{ id: string }> };

export default async function CertificationPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [row] = id === "new" ? [null] : await db.select().from(certifications).where(eq(certifications.id, Number(id) || 0));
  if (row === undefined) notFound();

  return (
    <>
      <h1 className="a-title" style={{ marginBottom: 24 }}>
        {row ? "Edit certificate" : "Add a certificate"}
      </h1>
      <CertificationForm row={row} />
    </>
  );
}
