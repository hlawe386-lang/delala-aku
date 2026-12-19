"use client";

import { useActionState } from "react";
import { FileUp } from "lucide-react";
import { uploadVerificationDocument, type ActionResult } from "@/app/actions";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function VerificationUpload({
  documents,
  labels,
}: {
  documents: string[];
  labels: { title: string; desc: string; choose: string; submit: string; view: string };
}) {
  const [state, formAction, pending] = useActionState(uploadVerificationDocument, initial);

  return (
    <div>
      {documents.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {documents.map((d) => (
            <li key={d}>
              <a
                href={d}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-emerald-700 underline"
              >
                {labels.view}: {d.split("/").pop()}
              </a>
            </li>
          ))}
        </ul>
      )}
      <form action={formAction} className="flex flex-wrap items-end gap-3">
        <label className="block flex-1 min-w-[220px]">
          <span className="mb-1 block text-xs font-semibold text-stone-500">{labels.choose}</span>
          <input name="document" type="file" accept="image/*,application/pdf" required className={inputCls} />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
        >
          <FileUp className="h-4 w-4" />
          {pending ? "..." : labels.submit}
        </button>
      </form>
      {state.error && (
        <p className="mt-3 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}
    </div>
  );
}
