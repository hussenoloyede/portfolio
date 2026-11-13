"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { timeline } from "@/db/schema";
import { Checkbox, FormProblems, MONTH_OPTIONS, Select, TextInput } from "../../_components/inputs";
import { SubmitButton } from "../../_components/SubmitButton";
import { EMPTY_STATE } from "../../_lib/form-state";
import { saveTimelineEntry } from "./actions";

type Row = typeof timeline.$inferSelect;

const KINDS = [
  { value: "Education", label: "Education" },
  { value: "Experience", label: "Experience" },
];

export function TimelineForm({ row }: { row: Row | null }) {
  const [state, action] = useActionState(saveTimelineEntry.bind(null, row?.id ?? null), EMPTY_STATE);

  return (
    <form action={action} className="a-form">
      <FormProblems state={state} />
      <Select state={state} name="kind" label="Kind" stored={row?.kind ?? "Education"} options={KINDS} />
      <TextInput state={state} name="title" label="Title" stored={row?.title} hint="The course or the role. For example: Bachelor's degree, Computer Science." />
      <TextInput state={state} name="place" label="Place" stored={row?.place} hint="The university, company or club." />
      <div className="a-row">
        <TextInput state={state} name="startYear" label="Start year" stored={row?.startYear} inputMode="numeric" hint="The big number on the timeline. Entries sort by this." />
        <Select state={state} name="startMonth" label="Start month" stored={row?.startMonth} options={MONTH_OPTIONS} />
      </div>
      <div className="a-row">
        <TextInput state={state} name="endYear" label="End year" stored={row?.endYear} inputMode="numeric" hint="Leave empty if it has no end date." />
        <Select state={state} name="endMonth" label="End month" stored={row?.endMonth} options={MONTH_OPTIONS} />
      </div>
      <Checkbox state={state} name="isCurrent" label='Still going (shows "present" as the end)' stored={row?.isCurrent ?? false} />
      <TextInput state={state} name="tags" label="Small pills" stored={row?.tags.join(", ")} hint="Optional. Separate with commas: Part-time, Wireframing. Six at most." />
      <div className="a-actions">
        <SubmitButton>{row ? "Save changes" : "Add entry"}</SubmitButton>
        <Link href="/admin/timeline" className="a-btn a-btn-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
