import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db/client";
import { achievements } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { AchievementForm } from "../AchievementForm";

type Props = { params: Promise<{ id: string }> };

export default async function AchievementPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [row] = id === "new" ? [null] : await db.select().from(achievements).where(eq(achievements.id, Number(id) || 0));
  if (row === undefined) notFound();

  return (
    <>
      <h1 className="a-title" style={{ marginBottom: 24 }}>
        {row ? "Edit proud moment" : "Add a proud moment"}
      </h1>
      <AchievementForm row={row} />
    </>
  );
}
