"use client";

import { useActionState, useRef, useState } from "react";
import { Mic, Send, Square } from "lucide-react";
import { sendMessage, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };

export default function MessageComposer({
  m,
  contacts,
  defaultRecipient,
}: {
  m: Dict["messaging"];
  contacts: { id: string; name: string; role: string }[];
  defaultRecipient?: string;
}) {
  const [state, formAction, pending] = useActionState(sendMessage, initial);
  const fileRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [recError, setRecError] = useState(false);

  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  async function startRecording() {
    setRecError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find(
        (t) => MediaRecorder.isTypeSupported(t)
      );
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        stopTimer();
        setRecording(false);
        const type = rec.mimeType || "audio/webm";
        const ext = type.includes("mp4") || type.includes("m4a") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        const file = new File([new Blob(chunksRef.current, { type })], `voice-${Date.now()}.${ext}`, { type });
        const dt = new DataTransfer();
        dt.items.add(file);
        if (fileRef.current) fileRef.current.files = dt.files;
      };
      recorderRef.current = rec;
      rec.start();
      setSecs(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSecs((s) => s + 1), 1000);
    } catch {
      setRecError(true);
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  const mm = String(Math.floor(secs / 60)).padStart(1, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex gap-3">
        <select
          name="recipientId"
          required
          defaultValue={defaultRecipient ?? ""}
          className={inputCls}
        >
          <option value="" disabled>
            {m.selectRecipient}
          </option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.role})
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {m.send}
        </button>
      </div>
      <textarea
        name="body"
        rows={2}
        placeholder={m.typeMessage}
        className={inputCls}
      />
      <div className="flex items-center gap-3">
        <label className="cursor-pointer text-xs font-bold text-brand-700 hover:underline">
          📎 {m.attachment ?? "Attach file"}
          <input
            ref={fileRef}
            name="attachment"
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf,audio/*"
            className="hidden"
          />
        </label>
        {recording ? (
          <span className="inline-flex items-center gap-2 text-xs font-bold text-red-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            {m.recording ?? "Recording"} {mm}:{ss}
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-white transition hover:bg-red-500"
            >
              <Square className="h-3 w-3" />
              {m.stopRecording ?? "Stop"}
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={startRecording}
            title={m.recordVoice ?? "Record voice message"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gold-400 px-2.5 py-1.5 text-xs font-bold text-brand-950 transition hover:bg-gold-300"
          >
            <Mic className="h-3.5 w-3.5" />
            {m.recordVoice ?? "Voice message"}
          </button>
        )}
        {recError && (
          <span className="text-[10px] font-semibold text-red-500">
            {m.micDenied ?? "Microphone unavailable — check browser permission"}
          </span>
        )}
      </div>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
          {state.error}
        </p>
      )}
      {state.ok && !state.error && (
        <p className="rounded-lg bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
          {m.delivered}
        </p>
      )}
    </form>
  );
}
