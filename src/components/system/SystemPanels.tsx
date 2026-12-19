"use client";

import { useActionState, useTransition } from "react";
import { DatabaseBackup, History, RotateCcw } from "lucide-react";
import { restoreBackup, runBackup, updateBranding, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export function BackupPanel({
  s,
  backups,
}: {
  s: Dict["system"];
  backups: { name: string; sizeKb: number; date: string }[];
}) {
  const [state, formAction, pending] = useActionState(runBackup, initial);
  const [restoring, startRestore] = useTransition();
  void startRestore;

  return (
    <div>
      <form action={formAction} className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
        >
          <DatabaseBackup className="h-4 w-4" />
          {pending ? "..." : s.backupNow}
        </button>
        {state.ok && !state.error && (
          <span className="text-xs font-semibold text-emerald-700">{s.backupDone}</span>
        )}
        {state.error && <span className="text-xs font-semibold text-red-600">{state.error}</span>}
      </form>

      <p className="mt-4 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-400">
        <History className="h-3.5 w-3.5" /> {s.backupHistory}
      </p>
      <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
        {backups.map((b) => (
          <div
            key={b.name}
            className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-xs"
          >
            <span className="font-mono text-stone-600">{b.name}</span>
            <span className="flex items-center gap-2 text-stone-400">
              {b.sizeKb} KB · {b.date}
              <a href={`/api/backup?file=${encodeURIComponent(b.name)}`} className="font-bold text-sky-600 hover:underline">
                ↓
              </a>
              <form
                action={async (fd) => {
                  await restoreBackup(fd);
                }}
                className="inline"
                onSubmit={(e) => {
                  if (!confirm(s.restoreConfirm)) e.preventDefault();
                }}
              >
                <input type="hidden" name="backup" value={b.name} />
                <button
                  type="submit"
                  disabled={restoring}
                  className="inline-flex items-center gap-1 rounded border border-amber-200 px-1.5 py-0.5 font-bold text-amber-700 hover:bg-amber-50"
                >
                  <RotateCcw className="h-3 w-3" /> {s.restore}
                </button>
              </form>
            </span>
          </div>
        ))}
        {backups.length === 0 && <p className="text-xs text-stone-400">{s.noBackups}</p>}
      </div>
    </div>
  );
}

export function BrandingForm({
  s,
  brand,
}: {
  s: Dict["system"];
  brand: { platformName: string; tagline: string };
}) {
  const [state, formAction, pending] = useActionState(updateBranding, initial);
  return (
    <form action={formAction} className="mt-3 space-y-2">
      <input name="platformName" defaultValue={brand.platformName} placeholder={s.platformName} className={inputCls} />
      <input name="tagline" defaultValue={brand.tagline} placeholder={s.tagline} className={inputCls} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
      >
        {pending ? "..." : s.saveBranding}
      </button>
      {state.ok && !state.error && <span className="ml-2 text-xs font-semibold text-emerald-700">✓</span>}
    </form>
  );
}
