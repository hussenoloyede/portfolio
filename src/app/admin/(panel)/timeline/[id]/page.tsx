import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db/client";
import { timeline } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { TimelineForm } from "../TimelineForm";

type Props = { params: Promise<{ id: string }> };

export default async function TimelineEntryPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [row] = id === "new" ? [null] : await db.select().from(timeline).where(eq(timeline.id, Number(id) || 0));
  if (row === undefined) notFound();

  return (
    <>
      <h1 className="a-title" style={{ marginBottom: 24 }}>
        {row ? "Edit entry" : "Add an entry"}
      </h1>
      <TimelineForm row={row} />
    </>
  );
}
