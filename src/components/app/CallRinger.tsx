"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone, X } from "lucide-react";
import { getIncomingCall } from "@/app/actions";

export default function CallRinger({ labels }: { labels: { incoming: string; join: string; decline: string } }) {
  const [call, setCall] = useState<{ room: string; from: string } | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const c = await getIncomingCall();
        if (alive && c) setCall(c);
      } catch {
        /* ignore polling errors */
      }
    };
    tick();
    const id = setInterval(tick, 12000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!call) return null;

  return (
    <div className="menu-in fixed bottom-5 right-5 z-50 w-72 rounded-2xl border border-brand-200 bg-white p-4 shadow-2xl">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-white">
            <Phone className="h-4 w-4 animate-pulse" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-brand-950">{labels.incoming}</p>
            <p className="text-xs font-semibold text-stone-500">{call.from}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCall(null)}
          className="rounded-full p-1 text-stone-400 transition hover:bg-stone-100"
          aria-label={labels.decline}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <Link
        href={`/video/${call.room}`}
        className="glow-hover mt-3 block rounded-xl bg-brand-700 px-4 py-2.5 text-center text-sm font-bold text-white"
      >
        {labels.join}
      </Link>
    </div>
  );
}
