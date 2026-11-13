// The one place that answers "is this request from me?".
//
// Every admin page and every server action calls requireAdmin() first.
// Hiding a link is not protection: the check has to happen on the server,
// every time, like [Authorize] on each endpoint.

import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";

export async function getAdmin() {
  // Tells Next.js that everything from here on depends on the incoming
  // request, so it must never be prepared ahead of time or cached.
  await connection();

  const adminId = process.env.ADMIN_GITHUB_ID;
  const session = await auth();
  const githubId = session?.user?.githubId;

  // All three must exist and match. A missing ADMIN_GITHUB_ID lets nobody in.
  if (!adminId || !githubId || githubId !== adminId) return null;
  return session.user;
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/sign-in");
  return admin;
}
