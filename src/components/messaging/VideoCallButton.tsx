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
  const [error, setError] = useState(false);

  async function handleClick() {
    if (pending) return;
    setPending(true);
    setError(false);
    // Open synchronously inside the click — popup blockers reject window.open
    // after an await. The room name is deterministic, so we don't need to
    // wait for the server action to navigate.
    const win = window.open(
      `/video/${room}${audioOnly ? "?audio=1" : ""}`,
      "_blank"
    );
    try {
      const res = await startVideoCall(otherUserId, audioOnly);
      if (!res.ok) {
        win?.close();
        setError(true);
      }
    } catch {
      win?.close();
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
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
      {error && (
        <span className="text-[10px] font-semibold text-red-500">
          Call failed — user may be unavailable
        </span>
      )}
    </span>
  );
}
