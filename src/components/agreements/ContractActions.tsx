"use client";

import { useActionState } from "react";
import { Printer } from "lucide-react";
import Link from "next/link";
import { updateContractStatus, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

const initial: ActionResult = { ok: true };

export default function ContractActions({
  contractId,
  status,
  a,
}: {
  contractId: string;
  status: string;
  a: Dict["agreements"];
}) {
  const [state, formAction] = useActionState(
    updateContractStatus.bind(null, contractId),
    initial
  );

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Link
        href={`/agreements/${contractId}/print`}
        target="_blank"
        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-50"
      >
        <Printer className="h-3 w-3" />
        {a.print}
      </Link>
      <form action={formAction} className="flex gap-1.5">
        {status !== "SIGNED" && status !== "TERMINATED" && (
          <>
            <button
              type="submit"
              name="action"
              value="ISSUE"
              className="rounded-lg bg-sky-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-sky-500"
            >
              {a.issued}
            </button>
            <button
              type="submit"
              name="action"
              value="RENEW"
              className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-amber-400"
            >
              {a.renew}
            </button>
          </>
        )}
        {status !== "TERMINATED" && status !== "DISPUTED" && status !== "EXPIRED" && (
          <button
            type="submit"
            name="action"
            value="DISPUTE"
            className="rounded-lg border border-orange-200 px-2.5 py-1.5 text-[11px] font-bold text-orange-600 transition hover:bg-orange-50"
          >
            {a.dispute}
          </button>
        )}
        {status === "DISPUTED" && (
          <button
            type="submit"
            name="action"
            value="RESOLVE"
            className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-600"
          >
            {a.resolve}
          </button>
        )}
        {status !== "TERMINATED" && status !== "DISPUTED" && (
          <button
            type="submit"
            name="action"
            value="TERMINATE"
            className="rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-50"
          >
            {a.terminate}
          </button>
        )}
      </form>
      {state.error && (
        <span className="text-[10px] font-semibold text-red-500">{state.error}</span>
      )}
    </div>
  );
}
