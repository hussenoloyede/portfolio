// Where uploaded files are kept.
//
//   On Vercel:  Vercel Blob. Connecting a Blob store to the project sets
//               BLOB_STORE_ID (newer stores) or BLOB_READ_WRITE_TOKEN (older
//               ones), and the @vercel/blob package finds either by itself.
//   On my PC:   the .data/uploads folder, served back by the route in
//               src/app/uploads/[...path]/route.ts.
//
// Both return a URL that goes into the database, and the rest of the app
// never needs to know which one was used.

import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");

function usingBlob(): boolean {
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return true;
  // Vercel's servers have no disk that keeps files, so the local fallback
  // would lose every upload. Better to stop with a clear message.
  if (process.env.VERCEL) {
    throw new Error("No Blob store is connected to this Vercel project. Connect one under Storage, then redeploy.");
  }
  return false;
}

// folder groups files by what they are: "certificates", "screenshots" ...
export async function saveFile(folder: string, name: string, bytes: Uint8Array, contentType: string): Promise<string> {
  if (usingBlob()) {
    // addRandomSuffix: two files with the same name never overwrite each other.
    const blob = await put(`${folder}/${name}`, Buffer.from(bytes), {
      access: "public",
      contentType,
      addRandomSuffix: true,
    });
    return blob.url;
  }

  const unique = `${randomBytes(6).toString("hex")}-${name}`;
  await mkdir(path.join(LOCAL_UPLOAD_DIR, folder), { recursive: true });
  await writeFile(path.join(LOCAL_UPLOAD_DIR, folder, unique), bytes);
  return `/uploads/${folder}/${unique}`;
}

// Removes a file this module stored. Files that ship with the site
// (for example /logos/git.svg) are left alone.
export async function deleteFile(url: string | null | undefined): Promise<void> {
  if (!url) return;

  try {
    if (url.startsWith("/uploads/")) {
      const relative = url.slice("/uploads/".length);
      const target = path.join(LOCAL_UPLOAD_DIR, relative);
      if (target.startsWith(LOCAL_UPLOAD_DIR + path.sep)) await unlink(target);
    } else if (url.includes(".blob.vercel-storage.com/") && usingBlob()) {
      await del(url);
    }
  } catch {
    // A file that is already gone is not worth failing the whole action for.
  }
}
