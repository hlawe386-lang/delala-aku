"use client";

import { useActionState } from "react";
import { createTicket, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };
const categories = ["GENERAL", "ACCOUNT", "PAYMENT", "TECHNICAL"];
const priorities = ["LOW", "NORMAL", "HIGH", "URGENT"];

export default function TicketForm({ s }: { s: Dict["support"] }) {
  const [state, formAction, pending] = useActionState(createTicket, initial);
  const catLabel = (c: string) =>
    c === "GENERAL" ? s.categories.general
    : c === "ACCOUNT" ? s.categories.account
    : c === "PAYMENT" ? s.categories.payment
    : s.categories.technical;

  return (
    <form action={formAction} className="grid gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{s.subject} *</span>
        <input name="subject" required className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{s.category}</span>
        <select name="category" className={inputCls} defaultValue="GENERAL">
          {categories.map((c) => (
            <option key={c} value={c}>{catLabel(c)}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{s.priority}</span>
        <select name="priority" className={inputCls} defaultValue="NORMAL">
          {priorities.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </label>
      {state.error && (
        <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">{state.error}</p>
      )}
      {state.ok && !state.error && (
        <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">{s.submitTicket} ✓</p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-60">
          {pending ? "..." : s.submitTicket}
        </button>
      </div>
    </form>
  );
}
