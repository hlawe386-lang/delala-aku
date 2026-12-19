"use client";

import { useTransition } from "react";
import { updateJobLifecycle } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

export default function JobActions({
  jobId,
  status,
  f,
}: {
  jobId: string;
  status: string;
  f: Dict["employerDash"]["postJobForm"];
}) {
  const [pending, startTransition] = useTransition();

  const run = (action: string) => {
    const fd = new FormData();
    fd.set("action", action);
    startTransition(async () => {
      await updateJobLifecycle(jobId, fd);
    });
  };

  const btn =
    "rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition disabled:opacity-50";

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {status === "DRAFT" && (
        <button type="button" disabled={pending} onClick={() => run("PUBLISH")} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-500`}>
          {f.publish}
        </button>
      )}
      {status === "OPEN" && (
        <>
          <button type="button" disabled={pending} onClick={() => run("CLOSE")} className={`${btn} bg-stone-100 text-stone-600 hover:bg-stone-200`}>
            {f.close}
          </button>
          <button type="button" disabled={pending} onClick={() => run("FILL")} className={`${btn} bg-emerald-100 text-emerald-700 hover:bg-emerald-200`}>
            {f.fill}
          </button>
        </>
      )}
      {(status === "CLOSED" || status === "FILLED") && (
        <button type="button" disabled={pending} onClick={() => run("REOPEN")} className={`${btn} bg-sky-100 text-sky-700 hover:bg-sky-200`}>
          {f.reopen}
        </button>
      )}
      {status !== "ARCHIVED" && (
        <button type="button" disabled={pending} onClick={() => run("ARCHIVE")} className={`${btn} border border-red-200 text-red-600 hover:bg-red-50`}>
          {f.archive}
        </button>
      )}
    </div>
  );
}
