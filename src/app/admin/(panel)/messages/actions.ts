"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { messages } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

// refresh() redraws the page I am on with fresh data. The other admin actions
// call updateTag() instead, because they also change the public site.

export async function markMessage(id: number, read: boolean) {
  await requireAdmin();
  if (!Number.isInteger(id)) return;
  await db
    .update(messages)
    .set({ readAt: read ? new Date() : null })
    .where(eq(messages.id, id));
  refresh();
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  if (!Number.isInteger(id)) return;
  await db.delete(messages).where(eq(messages.id, id));
  refresh();
}
