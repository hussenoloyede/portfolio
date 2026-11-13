// Checks a file someone uploads in the admin panel before it is stored.
// The same rules as ToolFleet and Teduh Claims:
//   - the type is decided by the file's first bytes, never by its name or
//     by the content type the browser claims
//   - a size cap
//   - the name is cleaned, because it ends up in a URL

import "server-only";

export type FileKind = "pdf" | "png" | "jpeg" | "webp";

const KINDS: Record<FileKind, { extension: string; contentType: string; label: string }> = {
  pdf: { extension: "pdf", contentType: "application/pdf", label: "PDF" },
  png: { extension: "png", contentType: "image/png", label: "PNG" },
  jpeg: { extension: "jpg", contentType: "image/jpeg", label: "JPEG" },
  webp: { extension: "webp", contentType: "image/webp", label: "WebP" },
};

export const IMAGES: FileKind[] = ["png", "jpeg", "webp"];
export const IMAGES_AND_PDF: FileKind[] = ["png", "jpeg", "webp", "pdf"];

// Vercel refuses request bodies over 4.5 MB, so the cap sits just under that.
export const MAX_BYTES = 4 * 1024 * 1024;

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((byte, index) => bytes[offset + index] === byte);
}

// Every file format begins with a fixed "magic number".
function sniff(bytes: Uint8Array): FileKind | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return "pdf"; // %PDF-
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return "webp"; // RIFF....WEBP
  return null;
}

// "..\\..\\My receipt (1).pdf" -> "My_receipt__1_"
export function cleanName(name: string): string {
  const lastPart = name.split(/[\\/]/).pop() ?? "";
  const withoutExtension = lastPart.replace(/\.[^.]*$/, "");
  const cleaned = withoutExtension.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80);
  return cleaned || "file";
}

export type CheckedFile = { name: string; bytes: Uint8Array; contentType: string };

// A form's file input always sends something. An empty one means "no file chosen".
export function hasFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

// Returns the checked file, or a message to show next to the field.
export async function checkUpload(file: File, allowed: FileKind[]): Promise<CheckedFile | { error: string }> {
  const allowedLabels = allowed.map((kind) => KINDS[kind].label).join(", ");

  if (file.size > MAX_BYTES) {
    const megabytes = (file.size / 1024 / 1024).toFixed(1);
    return { error: `The file is ${megabytes} MB. The limit is 4 MB.` };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind || !allowed.includes(kind)) {
    return { error: `That file type isn't accepted here. Use ${allowedLabels}.` };
  }

  return {
    name: `${cleanName(file.name)}.${KINDS[kind].extension}`,
    bytes,
    contentType: KINDS[kind].contentType,
  };
}
