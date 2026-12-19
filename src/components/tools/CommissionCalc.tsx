"use client";

import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

export default function CommissionCalc({ c }: { c: Dict["commission"] }) {
  const [jobValue, setJobValue] = useState(30000);
  const [rate, setRate] = useState(10);
  const commission = Math.round((jobValue * rate) / 100);

  return (
    <div className="mt-4 space-y-4">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.jobValue}
        </span>
        <input
          type="number"
          className={inputCls}
          value={jobValue}
          onChange={(e) => setJobValue(Number(e.target.value) || 0)}
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-stone-500">
          {c.rate}
        </span>
        <input
          type="number"
          className={inputCls}
          value={rate}
          onChange={(e) => setRate(Number(e.target.value) || 0)}
        />
      </label>
      <div className="rounded-xl bg-emerald-50 p-3 text-center">
        <p className="text-[10px] font-semibold text-stone-500">{c.calculated}</p>
        <p className="text-xl font-extrabold text-emerald-800">
          ETB {commission.toLocaleString("en-US")}
        </p>
        <p className="text-[10px] text-stone-400">({rate}%)</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="rounded-xl border border-emerald-200 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
        >
          {c.calculate}
        </button>
        <button
          type="button"
          className="rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
        >
          {c.confirmPayment}
        </button>
      </div>
    </div>
  );
}
