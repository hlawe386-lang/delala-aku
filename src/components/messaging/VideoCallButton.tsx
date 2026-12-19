"use client";

import { useState } from "react";
import { Phone, Video } from "lucide-react";
import { startVideoCall } from "@/app/actions";

export default function VideoCallButton({
  otherUserId,
  room,
  label,
  audioOnly = false,
}: {
  otherUserId: string;
  room: string;
  label: string;
  audioOnly?: boolean;
}) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    if (pending) return;
    setPending(true);
    try {
      const res = await startVideoCall(otherUserId);
      if (res.ok) {
        window.open(`/video/${res.room}${audioOnly ? "?audio=1" : ""}`, "_blank");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold text-white transition disabled:opacity-60 ${
        audioOnly
          ? "bg-gold-400 hover:bg-gold-300"
          : "bg-brand-700 hover:bg-brand-600"
      }`}
    >
      {audioOnly ? (
        <Phone className="h-3.5 w-3.5" />
      ) : (
        <Video className="h-3.5 w-3.5" />
      )}
      {pending ? "..." : label}
    </button>
  );
}
