"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { sendMessage, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function MessageComposer({
  m,
  contacts,
  defaultRecipient,
}: {
  m: Dict["messaging"];
  contacts: { id: string; name: string; role: string }[];
  defaultRecipient?: string;
}) {
  const [state, formAction, pending] = useActionState(sendMessage, initial);

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex gap-3">
        <select
          name="recipientId"
          required
          defaultValue={defaultRecipient ?? ""}
          className={inputCls}
        >
          <option value="" disabled>
            {m.selectRecipient}
          </option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.role})
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {m.send}
        </button>
      </div>
      <textarea
        name="body"
        required
        rows={2}
        placeholder={m.typeMessage}
        className={inputCls}
      />
      <div className="flex items-center gap-3">
        <label className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline">
          📎 {m.attachment ?? "Attach file"}
          <input
            name="attachment"
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            className="hidden"
          />
        </label>
      </div>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
          {m.delivered}
        </p>
      )}
    </form>
  );
}
