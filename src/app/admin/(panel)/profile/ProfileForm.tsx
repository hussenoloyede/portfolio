"use client";

import { useActionState } from "react";
import type { profile } from "@/db/schema";
import { FileField } from "../../_components/FileField";
import { Checkbox, FormProblems, TextArea, TextInput } from "../../_components/inputs";
import { SubmitButton } from "../../_components/SubmitButton";
import type { ProfileState } from "../../_lib/form-state";
import { saveProfile } from "./actions";

type Row = typeof profile.$inferSelect;

const START: ProfileState = { errors: {}, values: null };

// [{ label: "Based in", value: "Alor Setar" }] -> "Based in: Alor Setar"
function toLines(facts: { label: string; value: string }[]): string {
  return facts.map((fact) => `${fact.label}: ${fact.value}`).join("\n");
}

export function ProfileForm({ row }: { row: Row }) {
  const [state, action] = useActionState(saveProfile, START);

  return (
    <form action={action} className="a-form">
      <FormProblems state={state} />
      {state.saved && (
        <p className="a-banner" role="status" style={{ background: "#e3f1e6", color: "#1d4d2b" }}>
          Saved. The site shows the changes now.
        </p>
      )}

      <h2 className="a-section" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
        Hero
      </h2>
      <div className="a-row a-row-3">
        <TextInput state={state} name="name" label="Full name" stored={row.name} />
        <TextInput state={state} name="firstName" label="First name" stored={row.firstName} hint="The giant word behind the video, and “Hi, I'm …”." />
        <TextInput state={state} name="initials" label="Initials" stored={row.initials} hint="The round mark top left." />
      </div>
      <TextInput state={state} name="role" label="Role" stored={row.role} hint="The big line in the hero and on the ID card." />
      <TextInput state={state} name="tagline" label="Line under the role" stored={row.tagline} />

      <h2 className="a-section">About</h2>
      <TextArea state={state} name="summary" label="Bio" stored={row.summary} rows={8} hint="Leave an empty line between paragraphs." />
      <TextArea state={state} name="quickFacts" label="Quick facts" stored={toLines(row.quickFacts)} rows={6} hint="One per line, written as Label: value. For example: Based in: Alor Setar, Malaysia. Eight at most." />
      <TextInput state={state} name="lookingFor" label="Looking for" stored={row.lookingFor} hint="Optional. The last quick fact, and the “Next” card that ends the timeline. Empty hides both." />
      <TextInput state={state} name="quote" label="Quote" stored={row.quote} hint="Optional. One line in italics under the quick facts." />

      <h2 className="a-section">Links and contact</h2>
      <div className="a-row">
        <TextInput state={state} name="githubUrl" label="GitHub link" stored={row.githubUrl} inputMode="url" hint="Empty removes the GitHub buttons." />
        <TextInput state={state} name="linkedinUrl" label="LinkedIn link" stored={row.linkedinUrl} inputMode="url" hint="Empty removes the LinkedIn buttons." />
      </div>
      <div className="a-row">
        <div className="a-field">
          <TextInput state={state} name="email" label="Email" stored={row.email} inputMode="email" />
          <Checkbox state={state} name="showEmail" label="Show my email on the site" stored={row.showEmail} />
        </div>
        <div className="a-field">
          <TextInput state={state} name="phone" label="Phone" stored={row.phone} inputMode="tel" />
          <Checkbox state={state} name="showPhone" label="Show my phone number on the site" stored={row.showPhone} />
        </div>
      </div>
      <p className="a-note">Email and phone stay private unless their box is ticked.</p>

      <h2 className="a-section">Résumé and photo</h2>
      <FileField label="Résumé" name="resume" current={row.resumeUrl} accept=".pdf" hint="PDF, up to 4 MB. The Résumé buttons appear only while a file is here." error={state.errors.resume} />
      <FileField label="Photo for the ID card" name="portrait" current={row.portraitUrl} accept=".png,.jpg,.jpeg,.webp" hint="PNG, JPEG or WebP, up to 4 MB. A portrait shape works best (taller than wide)." error={state.errors.portrait} isImage />

      <h2 className="a-section">ID card</h2>
      <TextArea state={state} name="idFields" label="Front: the three small fields" stored={toLines(row.idFields)} rows={3} hint="One per line, written as Label: value. Three at most. Real facts only." />
      <TextArea state={state} name="idFacts" label="Back: the “What I am” list" stored={row.idFacts.join("\n")} rows={6} hint="One per line, six at most." />

      <p className="a-note">The hero video is made by scripts/build-hero-assets.py, so it is not edited here.</p>

      <div className="a-actions">
        <SubmitButton>Save profile</SubmitButton>
      </div>
    </form>
  );
}
