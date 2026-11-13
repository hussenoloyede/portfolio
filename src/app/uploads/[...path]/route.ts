// Serves files from .data/uploads while working on my PC.
// A route handler is an HTTP endpoint, like a minimal API endpoint in ASP.NET Core.
// On Vercel uploads live in Vercel Blob, so this folder is empty and every
// request here answers 404.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { LOCAL_UPLOAD_DIR } from "@/lib/storage";

const CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

type Context = { params: Promise<{ path: string[] }> }; // the URL parts after /uploads/

export async function GET(_request: Request, { params }: Context) {
  const { path: parts } = await params;
  const target = path.join(LOCAL_UPLOAD_DIR, ...parts);
  const contentType = CONTENT_TYPES[path.extname(target).toLowerCase()];

  // The path must stay inside the uploads folder ("../" tricks are refused)
  // and must be one of the types the admin can store.
  if (!target.startsWith(LOCAL_UPLOAD_DIR + path.sep) || !contentType) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const bytes = await readFile(target);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable", // each upload has a unique name
        "X-Content-Type-Options": "nosniff",
        // An SVG opened on its own can run scripts. This header forbids that.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
