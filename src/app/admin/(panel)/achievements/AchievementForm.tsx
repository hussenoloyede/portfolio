"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { achievements } from "@/db/schema";
import { FileField } from "../../_components/FileField";
import { FormProblems, TextArea, TextInput } from "../../_components/inputs";
import { SubmitButton } from "../../_components/SubmitButton";
import { EMPTY_STATE } from "../../_lib/form-state";
import { saveAchievement } from "./actions";

type Row = typeof achievements.$inferSelect;

export function AchievementForm({ row }: { row: Row | null }) {
  const [state, action] = useActionState(saveAchievement.bind(null, row?.id ?? null), EMPTY_STATE);

  return (
    <form action={action} className="a-form">
      <FormProblems state={state} />
      <TextInput state={state} name="label" label="Title" stored={row?.label} placeholder="Semiconductor Hackathon 2025" />
      <TextInput state={state} name="caption" label="Short line" stored={row?.caption} hint="A few words in small capitals under the title, like the organiser or the place you finished." />
      <TextArea state={state} name="detail" label="Detail" stored={row?.detail} rows={3} hint="Optional. One or two sentences on what happened." />
      <TextInput state={state} name="number" label="Number" stored={row?.number} inputMode="numeric" hint="Optional. A real count to show large on the card. Leave empty if there isn't one." />
      <FileField label="Picture" name="image" current={row?.imageUrl ?? null} accept=".png,.jpg,.jpeg,.webp" hint="Optional. PNG, JPEG or WebP, up to 4 MB. Shown across the top of the card." error={state.errors.image} isImage />
      <FileField label="Certificate" name="file" current={row?.fileUrl ?? null} accept=".pdf,.png,.jpg,.jpeg,.webp" hint="Optional. PDF or image, up to 4 MB. The card gets a Certificate button." error={state.errors.file} />
      <div className="a-actions">
        <SubmitButton>{row ? "Save changes" : "Add proud moment"}</SubmitButton>
        <Link href="/admin/achievements" className="a-btn a-btn-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
