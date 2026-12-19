export const instant = false;

import Link from "next/link";
import { cookies } from "next/headers";
import { LifeBuoy, Star } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import TicketForm from "@/components/support/TicketForm";
import TicketActions from "@/components/support/TicketActions";
import FeedbackForm from "@/components/support/FeedbackForm";
import { getSessionUser } from "@/lib/auth";
import { getTickets, getFeedbackStats, getComplaintAssignees } from "@/lib/queries";
import { prisma } from "@/lib/db";

function shellFor(user: { role: string } | null, lang: Lang) {
  if (user?.role === "EMPLOYER") return employerShell(lang);
  if (user?.role === "BROKER") return brokerShell(lang);
  if (user?.role === "OFFICER") return verificationShell(lang);
  if (user?.role === "SUPPORT_STAFF") return supportStaffShell(lang);
  return workerShell(lang);
}

const statusStyle: Record<string, string> = {
  OPEN: "bg-amber-100 text-amber-700",
  IN_PROGRESS: "bg-sky-100 text-sky-700",
  WAITING_USER: "bg-stone-200 text-stone-600",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-stone-100 text-stone-500",
};
const statusLabel: Record<string, string> = {
  OPEN: "open",
  IN_PROGRESS: "inProgress",
  WAITING_USER: "waitingUser",
  RESOLVED: "resolved",
  CLOSED: "closed",
};

const faqs = [
  { q: "How do I apply for a job?", a: "Log in as a worker, browse open jobs, and click Apply. Track status under My Applications." },
  { q: "How does verification work?", a: "Register your profile, then an officer reviews your documents. Approved profiles get a Verified badge." },
  { q: "How do brokers earn commission?", a: "Brokers refer workers to jobs; when the placement is confirmed paid, the commission is recorded automatically." },
  { q: "What if I have a dispute?", a: "File a complaint under Complaints — officers track and resolve each case." },
];

export default async function SupportPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const s = t.support;
  const user = await getSessionUser();
  const { nav } = shellFor(user ?? null, lang);

  const isManager = ["OFFICER", "BROKER", "SUPPORT_STAFF"].includes(user?.role ?? "");
  const [tickets, stats, feedback, assignees] = await Promise.all([
    user ? getTickets(user) : Promise.resolve([]),
    getFeedbackStats(),
    prisma.feedback.findMany({
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    isManager ? getComplaintAssignees() : Promise.resolve([]),
  ]);

  const openTickets = tickets.filter((x) => x.status === "OPEN").length;

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/support"
      title={s.title}
      subtitle={s.subtitle}
      userRole={user?.role ?? ""}
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-950">{tickets.length}</p>
          <p className="text-xs font-medium text-stone-500">{s.tickets}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-amber-600">{openTickets}</p>
          <p className="text-xs font-medium text-stone-500">{s.open}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-700">{stats.count}</p>
          <p className="text-xs font-medium text-stone-500">{s.feedback}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-2xl font-extrabold text-emerald-700">
            {stats.avgRating ? stats.avgRating.toFixed(1) : "—"} ★
          </p>
          <p className="text-xs font-medium text-stone-500">{s.rating}</p>
        </div>
      </div>

      {/* New ticket */}
      <section className="mt-6">
        <h2 className="mb-3 font-bold text-emerald-950">{s.newTicket}</h2>
        <TicketForm s={s} />
      </section>

      {/* Tickets table */}
      <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold text-emerald-950">{s.tickets}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">{s.ticketCode}</th>
                <th className="px-5 py-3">{s.subject}</th>
                {isManager && <th className="px-5 py-3">User</th>}
                <th className="px-5 py-3">{s.category}</th>
                <th className="px-5 py-3">{s.ticketStatus}</th>
                <th className="px-5 py-3">{s.priority}</th>
                <th className="px-5 py-3">{s.assignedTo}</th>
                <th className="px-5 py-3">Date</th>
                {isManager && <th className="px-5 py-3 text-right">{s.update}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {tickets.map((x) => (
                <tr key={x.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-emerald-800">
                    {x.ticketCode ?? "—"}
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald-950">
                    {x.subject}
                    {x.response && (
                      <span className="block max-w-[200px] truncate text-[10px] font-normal text-sky-600">
                        💬 {x.response}
                      </span>
                    )}
                  </td>
                  {isManager && (
                    <td className="px-5 py-4 text-stone-600">
                      {x.userName}
                      <span className="block text-[10px] text-stone-400">{x.user.role}</span>
                    </td>
                  )}
                  <td className="px-5 py-4 text-stone-600">{x.category}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[x.status] ?? "bg-stone-100 text-stone-600"}`}>
                      {s[statusLabel[x.status] as "open" | "inProgress" | "waitingUser" | "resolved" | "closed"] ?? x.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-600">{x.priority}</td>
                  <td className="px-5 py-4 text-stone-600">{x.assignedName ?? "—"}</td>
                  <td className="px-5 py-4 text-stone-500">{x.createdAt.toLocaleDateString()}</td>
                  {isManager && (
                    <td className="px-5 py-4">
                      <TicketActions ticketId={x.id} s={s} assignees={assignees} />
                    </td>
                  )}
                </tr>
              ))}
              {tickets.length === 0 && (
                <tr>
                  <td colSpan={isManager ? 9 : 7} className="px-5 py-10 text-center text-sm text-stone-400">
                    {s.noTickets}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs + complaints link */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-emerald-950">
            <LifeBuoy className="h-4 w-4 text-emerald-600" />
            {s.faqs}
          </h2>
          <div className="space-y-4">
            {faqs.map((f) => (
              <div key={f.q}>
                <p className="text-sm font-semibold text-emerald-900">{f.q}</p>
                <p className="mt-1 text-sm text-stone-500">{f.a}</p>
              </div>
            ))}
          </div>
          <Link href="/complaints" className="mt-5 inline-block text-sm font-bold text-emerald-700 hover:underline">
            {s.complaintsLink} →
          </Link>
        </section>

        {/* Feedback */}
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-bold text-emerald-950">
            <Star className="h-4 w-4 text-amber-500" />
            {s.feedback}
          </h2>
          <FeedbackForm s={s} />
          {feedback.length > 0 && (
            <div className="mt-4 space-y-2">
              {feedback.map((f) => (
                <div key={f.id} className="rounded-xl border border-stone-100 bg-white px-4 py-3 text-sm shadow-sm">
                  <p className="font-semibold text-amber-500">{"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}</p>
                  {f.comment && <p className="mt-1 text-stone-600">{f.comment}</p>}
                  <p className="mt-1 text-[11px] text-stone-400">
                    {f.user?.fullName ?? "User"} • {f.createdAt.toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
