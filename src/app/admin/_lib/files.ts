// One helper for the "current file / replace it / remove it" pattern that
// several admin forms share.

import "server-only";
import { deleteFile, saveFile } from "@/lib/storage";
import { checkUpload, hasFile, type FileKind } from "@/lib/uploads";

type Options = {
  formData: FormData;
  field: string; // the file input's name; its "remove" checkbox is `${field}Remove`
  current: string | null; // the URL stored right now
  folder: string;
  allowed: FileKind[];
};

// Works out what the stored URL should be after this save.
//   - a new file was chosen: check it, store it, delete the old one
//   - "remove" was ticked:   delete the old one
//   - otherwise:             keep what is there
export async function resolveFile({ formData, field, current, folder, allowed }: Options): Promise<{ url: string | null } | { error: string }> {
  const upload = formData.get(field);

  if (hasFile(upload)) {
    const checked = await checkUpload(upload, allowed);
    if ("error" in checked) return checked;
    const url = await saveFile(folder, checked.name, checked.bytes, checked.contentType);
    await deleteFile(current);
    return { url };
  }

  if (formData.get(`${field}Remove`) === "on") {
    await deleteFile(current);
    return { url: null };
  }

  return { url: current };
}
