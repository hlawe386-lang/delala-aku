"use client";

import { useState } from "react";
import { Video } from "lucide-react";
import { startVideoCall } from "@/app/actions";

export default function VideoCallButton({
  otherUserId,
  room,
  label,
}: {
  otherUserId: string;
  room: string;
  label: string;
}) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    if (pending) return;
    setPending(true);
    try {
      const res = await startVideoCall(otherUserId);
      if (res.ok) window.open(`/video/${res.room}`, "_blank");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
    >
      <Video className="h-3.5 w-3.5" />
      {pending ? "..." : label}
    </button>
  );
}
