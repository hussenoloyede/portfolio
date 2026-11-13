"use client";

// useActionState connects a form to a Server Action:
//   state  - what the action returned last time (errors and typed values)
//   action - what to put in <form action={...}>
// It is a client component because that hook needs the browser.

import Link from "next/link";
import { useActionState } from "react";
import type { certifications } from "@/db/schema";
import { FileField } from "../../_components/FileField";
import { FormProblems, MONTH_OPTIONS, Select, TextInput } from "../../_components/inputs";
import { SubmitButton } from "../../_components/SubmitButton";
import { EMPTY_STATE } from "../../_lib/form-state";
import { saveCertification } from "./actions";

type Row = typeof certifications.$inferSelect; // the TypeScript type of one table row

export function CertificationForm({ row }: { row: Row | null }) {
  const [state, action] = useActionState(saveCertification.bind(null, row?.id ?? null), EMPTY_STATE);

  return (
    <form action={action} className="a-form">
      <FormProblems state={state} />
      <TextInput state={state} name="title" label="Title" stored={row?.title} placeholder="Introduction to UX Design" />
      <TextInput state={state} name="issuer" label="Issued by" stored={row?.issuer} placeholder="GOMYCODE" />
      <div className="a-row">
        <TextInput state={state} name="issuedYear" label="Year" stored={row?.issuedYear} inputMode="numeric" placeholder="2023" />
        <Select state={state} name="issuedMonth" label="Month" stored={row?.issuedMonth} options={MONTH_OPTIONS} />
      </div>
      <TextInput state={state} name="credentialUrl" label="Credential link" stored={row?.credentialUrl} inputMode="url" hint="Optional. The page that proves the certificate, if there is one." />
      <FileField label="Certificate file" name="file" current={row?.fileUrl ?? null} accept=".pdf,.png,.jpg,.jpeg,.webp" hint="Optional. PDF, PNG, JPEG or WebP, up to 4 MB." error={state.errors.file} />
      <div className="a-actions">
        <SubmitButton>{row ? "Save changes" : "Add certificate"}</SubmitButton>
        <Link href="/admin/certifications" className="a-btn a-btn-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
