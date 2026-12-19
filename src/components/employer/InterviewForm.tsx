"use client";

import { scheduleInterview } from "@/app/actions";

export default function InterviewForm({
  appId,
  label,
}: {
  appId: string;
  label: string;
}) {
  return (
    <form
      action={scheduleInterview.bind(null, appId)}
      className="flex items-center gap-1.5"
    >
      <input
        type="datetime-local"
        name="interviewAt"
        required
        className="rounded-lg border border-stone-200 px-2 py-1 text-[11px]"
      />
      <button
        type="submit"
        className="rounded-lg bg-sky-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-sky-500"
      >
        {label}
      </button>
    </form>
  );
}
