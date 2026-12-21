export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Video } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { videoRoomParticipants } from "@/lib/video";

export default async function VideoPage({
  params,
  searchParams,
}: {
  params: Promise<{ room: string }>;
  searchParams: Promise<{ audio?: string }>;
}) {
  const { room } = await params;
  const { audio } = await searchParams;
  const user = await getSessionUser();

  if (!user) redirect("/login");

  const participants = videoRoomParticipants(room);
  if (!participants || !participants.includes(user.id)) {
    redirect("/messages");
  }

  const opts: Record<string, string> = {
    "config.prejoinPageEnabled": "true",
    "config.startWithAudioMuted": "false",
    "userInfo.displayName": user.fullName || user.phone,
  };
  if (audio === "1") {
    opts["config.startWithVideoMuted"] = "true";
  }
  const src = `https://meet.jit.si/${encodeURIComponent(room)}?${new URLSearchParams(opts).toString()}`;

  return (
    <div className="flex h-dvh flex-col bg-brand-950">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <Link
          href="/messages"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-brand-100 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Messages
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300">
          <Video className="h-3.5 w-3.5 text-gold-400" />
          Delala Video Call
        </span>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-brand-100 transition hover:bg-white/20"
        >
          Open full screen ↗
        </a>
      </div>
      <p className="bg-gold-400/10 px-4 py-1.5 text-center text-[11px] font-semibold text-gold-300">
        Tip: allow camera & microphone when asked. If the other person waits in the lobby, click “Let in”.
      </p>
      <iframe
        src={src}
        allow="camera *; microphone *; autoplay *; fullscreen *; display-capture *; speaker-selection *"
        allowFullScreen
        loading="eager"
        className="min-h-0 w-full flex-1 border-0"
        title="Delala video call"
      />
    </div>
  );
}
