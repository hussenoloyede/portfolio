import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db/client";
import { projects, skills } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { ProjectForm } from "../ProjectForm";

type Props = { params: Promise<{ id: string }> };

export default async function ProjectPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [row] = id === "new" ? [null] : await db.select().from(projects).where(eq(projects.id, Number(id) || 0));
  if (row === undefined) notFound();

  // Every skill, grouped by family, for the tech stack tick boxes.
  const allSkills = await db.select({ name: skills.name, family: skills.family }).from(skills).orderBy(asc(skills.position));
  const families = [...new Set(allSkills.map((skill) => skill.family))];
  const skillFamilies = families.map((family) => ({
    family,
    names: allSkills.filter((skill) => skill.family === family).map((skill) => skill.name),
  }));

  return (
    <>
      <h1 className="a-title" style={{ marginBottom: 24 }}>
        {row ? `Edit ${row.title}` : "Add a project"}
      </h1>
      <ProjectForm row={row} skillFamilies={skillFamilies} />
    </>
  );
}
