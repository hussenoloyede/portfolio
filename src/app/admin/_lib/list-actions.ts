"use server";

// Actions every admin list shares: move up or down, show or hide, delete.
//
// "use server" at the top makes each exported function a Server Action: the
// browser can call it (through a form), but it runs on the server. Because
// anyone can send that request, each action checks requireAdmin() itself
// and treats its arguments as untrusted.

import { and, asc, desc, eq, gt, lt } from "drizzle-orm";
import { updateTag } from "next/cache";
import { db } from "@/db/client";
import { CONTENT_TAG } from "@/db/queries";
import { achievements, certifications, projects, skills, timeline } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { deleteFile } from "@/lib/storage";

// The tables that have a manual order. (The timeline sorts itself by date.)
const ORDERED = { skills, projects, certifications, achievements };
const ALL = { ...ORDERED, timeline };

export type ListKind = keyof typeof ALL;
type OrderedKind = keyof typeof ORDERED;

function isOrdered(kind: string): kind is OrderedKind {
  return kind in ORDERED;
}

function isKind(kind: string): kind is ListKind {
  return kind in ALL;
}

// Swaps an item with its neighbour above or below.
export async function moveItem(kind: string, id: number, direction: "up" | "down") {
  await requireAdmin();
  if (!isOrdered(kind) || !Number.isInteger(id)) return;
  const table = ORDERED[kind];

  const [item] = await db.select({ id: table.id, position: table.position }).from(table).where(eq(table.id, id));
  if (!item) return;

  // The neighbour is the closest item before (up) or after (down) this one.
  const [neighbour] = await db
    .select({ id: table.id, position: table.position })
    .from(table)
    .where(direction === "up" ? lt(table.position, item.position) : gt(table.position, item.position))
    .orderBy(direction === "up" ? desc(table.position) : asc(table.position))
    .limit(1);
  if (!neighbour) return; // already first or last

  // A transaction: both updates happen, or neither does.
  await db.transaction(async (tx) => {
    await tx.update(table).set({ position: neighbour.position }).where(eq(table.id, item.id));
    await tx.update(table).set({ position: item.position }).where(eq(table.id, neighbour.id));
  });

  updateTag(CONTENT_TAG); // the public page rebuilds with the new order
}

export async function toggleVisible(kind: string, id: number) {
  await requireAdmin();
  if (!isKind(kind) || !Number.isInteger(id)) return;
  const table = ALL[kind];

  const [item] = await db.select({ visible: table.visible }).from(table).where(eq(table.id, id));
  if (!item) return;

  await db.update(table).set({ visible: !item.visible }).where(and(eq(table.id, id)));
  updateTag(CONTENT_TAG);
}

export async function deleteItem(kind: string, id: number) {
  await requireAdmin();
  if (!isKind(kind) || !Number.isInteger(id)) return;

  // Delete the row, then any files it owned.
  const files: (string | null)[] = [];
  if (kind === "skills") {
    const [row] = await db.delete(skills).where(eq(skills.id, id)).returning();
    files.push(row?.logoUrl ?? null);
  } else if (kind === "projects") {
    const [row] = await db.delete(projects).where(eq(projects.id, id)).returning();
    files.push(...(row?.screenshots ?? []));
  } else if (kind === "certifications") {
    const [row] = await db.delete(certifications).where(eq(certifications.id, id)).returning();
    files.push(row?.fileUrl ?? null);
  } else if (kind === "achievements") {
    const [row] = await db.delete(achievements).where(eq(achievements.id, id)).returning();
    files.push(row?.imageUrl ?? null, row?.fileUrl ?? null);
  } else {
    await db.delete(timeline).where(eq(timeline.id, id));
  }

  await Promise.all(files.map((url) => deleteFile(url)));
  updateTag(CONTENT_TAG);
}
