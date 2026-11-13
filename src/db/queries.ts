// Reads everything the public site shows, in one cached call.

import "server-only";
import { asc, eq } from "drizzle-orm";
import { cacheTag } from "next/cache";
import type { ContentData } from "@/lib/content";
import { db } from "./client";
import { achievements, certifications, profile, projects, skills, timeline } from "./schema";

// Every admin action that changes content calls updateTag(CONTENT_TAG),
// which throws this cached result away.
export const CONTENT_TAG = "content";

export async function getStoredContent(): Promise<ContentData> {
  // "use cache" stores the result on the server, so visitors do not each
  // cause six database queries. The tag is the handle for clearing it.
  "use cache";
  cacheTag(CONTENT_TAG);

  const [profileRows, skillRows, projectRows, timelineRows, certificationRows, achievementRows] = await Promise.all([
    db.select().from(profile).where(eq(profile.id, 1)),
    db.select().from(skills).where(eq(skills.visible, true)).orderBy(asc(skills.position)),
    db.select().from(projects).where(eq(projects.visible, true)).orderBy(asc(projects.position)),
    db.select().from(timeline).where(eq(timeline.visible, true)),
    db.select().from(certifications).where(eq(certifications.visible, true)).orderBy(asc(certifications.position)),
    db.select().from(achievements).where(eq(achievements.visible, true)).orderBy(asc(achievements.position)),
  ]);

  if (!profileRows[0]) {
    throw new Error("The database has no profile row yet. Run: npm run db:seed");
  }

  return {
    profile: profileRows[0],
    skills: skillRows,
    projects: projectRows,
    timeline: timelineRows,
    certifications: certificationRows,
    achievements: achievementRows,
  };
}
