"use client";

import { useTransition } from "react";
import { Ban, Flag, Undo2 } from "lucide-react";
import { blockUser, reportMessage, unblockUser } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

export function BlockButtons({
  userId,
  blocked,
  m,
}: {
  userId: string;
  blocked: boolean;
  m: Dict["messaging"];
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => (blocked ? unblockUser(userId) : blockUser(userId)))}
      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition disabled:opacity-50 ${
        blocked
          ? "border-stone-300 text-stone-600 hover:bg-stone-50"
          : "border-red-200 text-red-600 hover:bg-red-50"
      }`}
    >
      {blocked ? <Undo2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
      {blocked ? m.unblock : m.block}
    </button>
  );
}

export function ReportButton({
  messageId,
  reported,
  m,
}: {
  messageId: string;
  reported: boolean;
  m: Dict["messaging"];
}) {
  const [pending, start] = useTransition();
  if (reported) {
    return (
      <span className="text-[10px] font-bold text-red-500">{m.reportedMsg}</span>
    );
  }
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => reportMessage(messageId))}
      className="inline-flex items-center gap-1 text-[10px] font-bold text-stone-400 transition hover:text-red-600"
    >
      <Flag className="h-3 w-3" />
      {m.report}
    </button>
  );
}
