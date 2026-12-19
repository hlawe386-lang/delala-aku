"use client";

import { useActionState } from "react";
import { FileUp, PlusCircle } from "lucide-react";
import {
  addContractAmendment,
  uploadSignedContract,
  type ActionResult,
} from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export function SignedDocUpload({
  contractId,
  label,
}: {
  contractId: string;
  label: string;
}) {
  const [state, formAction] = useActionState(
    uploadSignedContract.bind(null, contractId),
    initial
  );
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="file" name="signedDoc" required className="max-w-[220px] text-xs" />
      <button
        type="submit"
        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
      >
        <FileUp className="h-3.5 w-3.5" />
        {label}
      </button>
      {state.error && <span className="text-[11px] font-semibold text-red-500">{state.error}</span>}
    </form>
  );
}

export function AmendmentForm({
  contractId,
  a,
}: {
  contractId: string;
  a: Dict["agreements"];
}) {
  const [state, formAction] = useActionState(
    addContractAmendment.bind(null, contractId),
    initial
  );
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input name="note" required placeholder={a.amendmentNote} className={`${inputCls} max-w-xs`} />
      <button
        type="submit"
        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
      >
        <PlusCircle className="h-3.5 w-3.5" />
        {a.addAmendment}
      </button>
      {state.error && <span className="text-[11px] font-semibold text-red-500">{state.error}</span>}
    </form>
  );
}
