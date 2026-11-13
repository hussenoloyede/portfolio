"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { projects } from "@/db/schema";
import { FormProblems, Select, TextArea, TextInput } from "../../_components/inputs";
import { SubmitButton } from "../../_components/SubmitButton";
import { EMPTY_STATE } from "../../_lib/form-state";
import { saveProject } from "./actions";

type Row = typeof projects.$inferSelect;

type Props = {
  row: Row | null;
  skillFamilies: { family: string; names: string[] }[]; // every skill, grouped for the tick boxes
};

const STATUSES = [
  { value: "In progress", label: "In progress" },
  { value: "Live", label: "Live" },
];

export function ProjectForm({ row, skillFamilies }: Props) {
  const [state, action] = useActionState(saveProject.bind(null, row?.id ?? null), EMPTY_STATE);

  const skillNames = skillFamilies.flatMap((group) => group.names);
  // After a refused save the ticked boxes come back in state.values.tech.
  const tech = state.values ? (state.values.tech ?? "").split("\n").filter(Boolean) : (row?.tech ?? []);
  const ticked = new Set(tech);
  // Tools on the project that are not in my skills list go in the free-text box.
  const others = tech.filter((name) => !skillNames.includes(name));

  return (
    <form action={action} className="a-form">
      <FormProblems state={state} />

      <TextInput state={state} name="title" label="Title" stored={row?.title} />
      <div className="a-row">
        <TextInput state={state} name="kicker" label="Small line above the title" stored={row?.kicker} placeholder="Firmware rollouts · Web app" />
        <Select state={state} name="status" label="Status" stored={row?.status ?? "In progress"} options={STATUSES} />
      </div>
      <TextArea state={state} name="description" label="Description" stored={row?.description} rows={3} hint="Two or three lines on what it is and who it is for." />
      <TextInput state={state} name="note" label="Small note" stored={row?.note} hint="Optional. A grey line under the description, for example a warning that the demo is slow to wake up." />
      <TextArea state={state} name="features" label="Features" stored={row?.features.join("\n")} rows={6} hint="One per line, eight at most. Keep each short: the panel shows them in two narrow columns." />

      <h2 className="a-section">Tech stack</h2>
      <p className="a-note">Tick the skills this project uses. Each chip on the site shows that skill&apos;s logo. A skill missing here? Add it under Skills first, or type it in the box below.</p>
      {skillFamilies.map((group) => (
        <fieldset key={group.family} className="a-field">
          <legend className="a-label">{group.family}</legend>
          <div className="a-chips">
            {group.names.map((name) => (
              <label key={name} className="a-chip">
                <input type="checkbox" name="tech" value={name} defaultChecked={ticked.has(name)} />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <TextInput state={state} name="techOther" label="Other tools" stored={others.join(", ")} hint="Optional. Tools that are not in my skills list, separated by commas. These chips have no logo." />

      <h2 className="a-section">Links</h2>
      <div className="a-row">
        <TextInput state={state} name="codeUrl" label="GitHub link" stored={row?.codeUrl} inputMode="url" hint="Optional. No link, no button." />
        <TextInput state={state} name="liveUrl" label="Live demo link" stored={row?.liveUrl} inputMode="url" hint="Optional. No link, no button." />
      </div>

      <h2 className="a-section">Screenshots</h2>
      <p className="a-note">The first one is the picture in the project&apos;s panel. Without any, the panel shows a grey drawing labelled &quot;Illustrative UI&quot;.</p>
      {row && row.screenshots.length > 0 && (
        <div className="a-chips">
          {row.screenshots.map((url, index) => (
            <div key={url} className="a-current">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Screenshot ${index + 1}`} />
              <label className="a-check">
                <input type="checkbox" name="removeScreenshot" value={url} /> Remove
              </label>
            </div>
          ))}
        </div>
      )}
      <div className="a-field">
        <label className="a-field">
          <span className="a-label">Add screenshots</span>
          <input type="file" name="screenshots" accept=".png,.jpg,.jpeg,.webp" multiple className="a-input" />
        </label>
        <span className="a-hint">PNG, JPEG or WebP. Six per project, and 4 MB in total per save.</span>
        {state.errors.screenshots && (
          <span className="a-error" role="alert">
            {state.errors.screenshots}
          </span>
        )}
      </div>

      <div className="a-actions">
        <SubmitButton>{row ? "Save changes" : "Add project"}</SubmitButton>
        <Link href="/admin/projects" className="a-btn a-btn-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
