"use client";

import { useActionState } from "react";
import { createAdjustment, type ActionResult } from "@/app/actions";
import { inputCls } from "@/components/register/RegisterShell";
import type { Dict } from "@/lib/i18n";

const initial: ActionResult = { ok: true };

export default function AdjustmentForm({
  brokers,
  c,
}: {
  brokers: { id: string; name: string }[];
  c: Dict["commission"];
}) {
  const [state, formAction, pending] = useActionState(createAdjustment, initial);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.brokerSelect} *</span>
        <select name="brokerId" required className={inputCls} defaultValue="">
          <option value="" disabled>Select</option>
          {brokers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.adjAmount} *</span>
        <input name="amount" type="number" step="0.01" required className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.adjKind} *</span>
        <select name="kind" required className={inputCls} defaultValue="ADJUSTMENT">
          <option value="ADJUSTMENT">{c.adjustmentKind}</option>
          <option value="REFUND">{c.refundKind}</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.method}</span>
        <select name="paymentMethod" className={inputCls} defaultValue="">
          <option value="">—</option>
          <option value="CASH">Cash</option>
          <option value="TELEBIRR">Telebirr</option>
          <option value="BANK">Bank Transfer</option>
          <option value="CHEQUE">Cheque</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.txnRef}</span>
        <input name="txnRef" className={inputCls} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.payer}</span>
        <input name="payerName" className={inputCls} />
      </label>
      <label className="block sm:col-span-2 lg:col-span-3">
        <span className="mb-1 block text-xs font-semibold text-stone-500">{c.adjDescription} *</span>
        <input name="description" required className={inputCls} />
      </label>
      <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "..." : c.record}
        </button>
        {state.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}
        {state.ok && <p className="text-sm font-semibold text-emerald-700">✓</p>}
      </div>
    </form>
  );
}
