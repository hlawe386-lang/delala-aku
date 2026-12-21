export const instant = false;

import { cookies } from "next/headers";
import Link from "next/link";
import { MessageSquare, Phone, Video } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import MessageComposer from "@/components/messaging/MessageComposer";
import VideoCallButton from "@/components/messaging/VideoCallButton";
import { BlockButtons, ReportButton } from "@/components/messaging/MessageActions";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  getConversations,
  getMessageContacts,
  getThread,
} from "@/lib/queries";
import { searchMessages } from "@/app/actions";
import { videoRoomFor } from "@/lib/video";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  if (user?.role === "SUPPORT_STAFF") return supportStaffShell(lang);
  return workerShell(lang);
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ with?: string; q?: string }>;
}) {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const m = t.messaging;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);
  const { with: otherId, q } = await searchParams;

  const convData = user ? await getConversations(user.id) : { conversations: [], blocked: [] };
  const conversations = convData.conversations;
  const blocked = convData.blocked;
  const contacts = user ? await getMessageContacts(user.id) : [];
  const searchResults =
    user && q ? await searchMessages(user.id, q) : null;

  let thread: Awaited<ReturnType<typeof getThread>> = [];
  let otherName = "";
  if (user && otherId) {
    thread = await getThread(user.id, otherId);
    // mark incoming messages as read
    await prisma.message.updateMany({
      where: { senderId: otherId, recipientId: user.id, read: false },
      data: { read: true },
    });
    otherName =
      thread.find((x) => x.senderId === otherId)?.sender.employerProfile?.companyName ??
      thread.find((x) => x.senderId === otherId)?.sender.fullName ??
      contacts.find((c) => c.id === otherId)?.name ??
      "";
  }

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/messages"
      title={m.title}
      subtitle={m.subtitle}
      userRole={user?.role ?? ""}
    >
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Conversation list */}
        <section className="rounded-2xl border border-brand-100 bg-white shadow-sm">
          <div className="border-b border-stone-100 px-4 py-3">
            <h2 className="text-sm font-bold text-brand-950">{m.conversations}</h2>
            <form method="get" className="mt-2 flex gap-1.5">
              <input
                name="q"
                defaultValue={q ?? ""}
                placeholder={m.searchPlaceholder}
                className="w-full rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-brand-700 px-2.5 py-1.5 text-[11px] font-bold text-white"
              >
                {m.search}
              </button>
            </form>
            {searchResults && (
              <div className="mt-2 max-h-40 space-y-1 overflow-y-auto">
                <p className="text-[10px] font-bold uppercase text-stone-400">
                  {searchResults.length} results
                </p>
                {searchResults.map((r) => (
                  <Link
                    key={r.id}
                    href={`/messages?with=${otherId ?? ""}&q=${encodeURIComponent(q ?? "")}`}
                    className="block rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs text-stone-600 hover:bg-brand-50"
                  >
                    <span className="font-semibold">{r.from} → {r.to}</span>
                    <span className="block truncate">{r.body}</span>
                  </Link>
                ))}
                {searchResults.length === 0 && (
                  <p className="text-xs text-stone-400">{m.noMessages}</p>
                )}
              </div>
            )}
          </div>
          <div className="max-h-[560px] divide-y divide-stone-100 overflow-y-auto">
            {conversations.map((c) => (
              <Link
                key={c.otherId}
                href={`/messages?with=${c.otherId}`}
                className={`flex items-center gap-3 px-4 py-3 transition hover:bg-brand-50/50 ${otherId === c.otherId ? "bg-brand-50" : ""}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                  {c.name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-brand-950">{c.name}</span>
                    {c.unread > 0 && (
                      <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {c.unread}
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-xs text-stone-500">{c.last}</span>
                </span>
              </Link>
            ))}
            {conversations.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-stone-400">{m.noConversations}</p>
            )}
          </div>
          {blocked.length > 0 && (
            <div className="border-t border-stone-100 p-3">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-stone-400">
                {m.blockedUsers}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {blocked.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600"
                  >
                    {b.name}
                    <BlockButtons userId={b.id} blocked m={m} />
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="border-t border-stone-100 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-400">{m.newMessage}</p>
            <div className="flex max-h-40 flex-col gap-1 overflow-y-auto">
              {contacts.slice(0, 30).map((c) => (
                <Link
                  key={c.id}
                  href={`/messages?with=${c.id}`}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-stone-600 transition hover:bg-brand-50"
                >
                  <span className="h-6 w-6 shrink-0 rounded-full bg-stone-100 text-center text-[10px] font-bold leading-6 text-stone-500">
                    {c.name.charAt(0)}
                  </span>
                  <span className="truncate">{c.name}</span>
                  <span className="ml-auto text-[10px] uppercase text-stone-400">{c.role}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Thread */}
        <section className="flex flex-col rounded-2xl border border-brand-100 bg-white shadow-sm">
          {otherId ? (
            <>
              <div className="border-b border-stone-100 px-5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-brand-950">{otherName}</h2>
                  <div className="flex items-center gap-2">
                    {user && (
                      <>
                        <VideoCallButton
                          otherUserId={otherId}
                          room={videoRoomFor(user.id, otherId)}
                          label={m.videoCall}
                        />
                        <VideoCallButton
                          otherUserId={otherId}
                          room={videoRoomFor(user.id, otherId)}
                          label={m.voiceCall}
                          audioOnly
                        />
                      </>
                    )}
                    <BlockButtons
                      userId={otherId}
                      blocked={blocked.some((b) => b.id === otherId)}
                      m={m}
                    />
                  </div>
                </div>
              </div>
              <div className="max-h-[380px] flex-1 space-y-3 overflow-y-auto p-5">
                {thread.map((msg) => {
                  const mine = msg.senderId === user?.id;
                  if (msg.body.startsWith("VCALL:")) {
                    const room = msg.body.slice(6);
                    const isVoice = room.includes("audio=1");
                    return (
                      <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm ${
                            mine ? "bg-brand-700 text-white" : "bg-stone-100 text-stone-800"
                          }`}
                        >
                          <p className="flex items-center gap-2 font-bold">
                            {isVoice ? <Phone className="h-4 w-4 text-gold-400" /> : <Video className="h-4 w-4 text-gold-400" />}
                            {isVoice ? m.voiceCall : m.videoCall}
                          </p>
                          <Link
                            href={`/video/${room}`}
                            target="_blank"
                            className={`mt-2 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                              mine
                                ? "bg-white/15 text-white hover:bg-white/25"
                                : "bg-brand-700 text-white hover:bg-brand-600"
                            }`}
                          >
                            {m.joinCall}
                          </Link>
                          <p className={`mt-1.5 text-[10px] ${mine ? "text-brand-200" : "text-stone-400"}`}>
                            {msg.createdAt.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          mine
                            ? "bg-brand-700 text-white"
                            : "bg-stone-100 text-stone-800"
                        }`}
                      >
                        {msg.body && <p className="whitespace-pre-wrap">{msg.body}</p>}
                        {msg.attachmentUrl &&
                          (/\.(webm|ogg|oga|mp3|m4a|wav|aac|opus|mp4)(\?.*)?$/i.test(msg.attachmentUrl) ? (
                            <audio controls preload="none" src={msg.attachmentUrl} className="mt-1 w-56 max-w-full" />
                          ) : (
                            <a
                              href={msg.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className={`mt-1 inline-block text-[11px] font-bold underline ${mine ? "text-brand-200" : "text-brand-700"}`}
                            >
                              📎 {msg.attachmentUrl.split("/").pop()}
                            </a>
                          ))}
                        <div className={`mt-1 flex items-center justify-between gap-2 text-[10px] ${mine ? "text-brand-200" : "text-stone-400"}`}>
                          <span>{msg.createdAt.toLocaleString()}</span>
                          <span className="flex items-center gap-1.5">
                            {mine && (
                              <span>{msg.read ? `✓✓ ${m.read}` : msg.deliveredAt ? `✓ ${m.sent}` : m.sent}</span>
                            )}
                            {!mine && <ReportButton messageId={msg.id} reported={msg.reported} m={m} />}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {thread.length === 0 && (
                  <p className="py-10 text-center text-sm text-stone-400">{m.noMessages}</p>
                )}
              </div>
              <div className="border-t border-stone-100 p-4">
                <MessageComposer
                  m={m}
                  contacts={contacts}
                  defaultRecipient={otherId}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-stone-400">
              <MessageSquare className="h-10 w-10" />
              <p className="text-sm">{m.noConversations}</p>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
