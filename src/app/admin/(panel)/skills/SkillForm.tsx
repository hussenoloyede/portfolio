"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import type { skills } from "@/db/schema";
import { Field } from "../../_components/Field";
import { FormProblems } from "../../_components/inputs";
import { LogoPicker } from "../../_components/LogoPicker";
import { SubmitButton } from "../../_components/SubmitButton";
import { EMPTY_STATE } from "../../_lib/form-state";
import { saveSkill } from "./actions";

type Row = typeof skills.$inferSelect;

type Props = {
  row: Row | null;
  families: string[]; // the families already in use, offered as suggestions
  lineIcons: string[];
};

export function SkillForm({ row, families, lineIcons }: Props) {
  const [state, action] = useActionState(saveSkill.bind(null, row?.id ?? null), EMPTY_STATE);
  const nameRef = useRef<HTMLInputElement>(null);
  const symbolRef = useRef<HTMLInputElement>(null);

  const shown = (name: string, stored: string | undefined) => state.values?.[name] ?? stored ?? "";

  // When a logo is picked and the name is still empty, fill in the name and
  // a first guess at the symbol. Both stay editable.
  function fillFromLogo(logoName: string) {
    if (nameRef.current && nameRef.current.value.trim() === "") nameRef.current.value = logoName;
    if (symbolRef.current && symbolRef.current.value.trim() === "") {
      symbolRef.current.value = logoName.charAt(0).toUpperCase() + logoName.charAt(1).toLowerCase();
    }
  }

  return (
    <form action={action} className="a-form">
      <FormProblems state={state} />

      <LogoPicker
        currentLogoUrl={row?.logoUrl ?? null}
        currentIcon={row?.icon ?? null}
        lineIcons={lineIcons}
        error={state.errors.logoChoice}
        fileError={state.errors.logoFile}
        onPick={fillFromLogo}
      />

      <div className="a-row a-row-3">
        <Field label="Name" error={state.errors.name}>
          <input ref={nameRef} type="text" name="name" className="a-input" defaultValue={shown("name", row?.name)} aria-invalid={Boolean(state.errors.name)} />
        </Field>
        <Field label="Symbol" hint="Two letters for the tile, like Re." error={state.errors.symbol}>
          <input ref={symbolRef} type="text" name="symbol" maxLength={3} className="a-input" defaultValue={shown("symbol", row?.symbol)} aria-invalid={Boolean(state.errors.symbol)} />
        </Field>
        <Field label="Family" hint="Pick one in use or type a new one." error={state.errors.family}>
          {/* A datalist is a text box that also suggests existing values. */}
          <input type="text" name="family" list="families" className="a-input" defaultValue={shown("family", row?.family)} aria-invalid={Boolean(state.errors.family)} />
          <datalist id="families">
            {families.map((family) => (
              <option key={family} value={family} />
            ))}
          </datalist>
        </Field>
      </div>

      <div className="a-actions">
        <SubmitButton>{row ? "Save changes" : "Add skill"}</SubmitButton>
        <Link href="/admin/skills" className="a-btn a-btn-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
