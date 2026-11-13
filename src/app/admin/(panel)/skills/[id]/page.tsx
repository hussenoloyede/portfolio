import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { LINE_ICON_NAMES } from "@/components/ui/TechLogo";
import { db } from "@/db/client";
import { skills } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { SkillForm } from "../SkillForm";

type Props = { params: Promise<{ id: string }> };

export default async function SkillPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [row] = id === "new" ? [null] : await db.select().from(skills).where(eq(skills.id, Number(id) || 0));
  if (row === undefined) notFound();

  const all = await db.select({ family: skills.family }).from(skills);
  const families = [...new Set(all.map((skill) => skill.family))];

  return (
    <>
      <h1 className="a-title">{row ? `Edit ${row.name}` : "Add a skill"}</h1>
      <p className="a-lead" style={{ marginBottom: 24 }}>
        Search for the tool and click its logo. The name and symbol fill in for you, and you can change them.
      </p>
      <SkillForm row={row} families={families} lineIcons={LINE_ICON_NAMES} />
    </>
  );
}
