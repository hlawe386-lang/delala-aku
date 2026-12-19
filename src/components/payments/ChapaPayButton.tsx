"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { initiateChapaPayment } from "@/app/actions";

export default function ChapaPayButton({
  referralId,
  label = "Pay online",
}: {
  referralId: string;
  label?: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError(null);
          const res = await initiateChapaPayment(referralId);
          if (res.ok && res.checkoutUrl) {
            window.location.href = res.checkoutUrl;
            return;
          }
          setError(res.error ?? "Payment unavailable");
          setPending(false);
        }}
        className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-500 disabled:opacity-60"
      >
        <CreditCard className="h-3 w-3" />
        {pending ? "..." : label}
      </button>
      {error && <span className="text-[10px] text-red-500">{error}</span>}
    </span>
  );
}
