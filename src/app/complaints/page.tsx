export const instant = false;

import { cookies } from "next/headers";
import { AlertTriangle, CheckCircle2, Clock, Scale } from "lucide-react";
import { type Lang, dictionaries } from "@/lib/i18n";
import { workerShell } from "@/lib/worker-shell";
import { employerShell } from "@/lib/employer-shell";
import { brokerShell } from "@/lib/broker-shell";
import { verificationShell } from "@/lib/verification-shell";
import { supportStaffShell } from "@/lib/support-shell";
import AppShell from "@/components/app/AppShell";
import ComplaintForm from "@/components/complaints/ComplaintForm";
import ComplaintActions from "@/components/complaints/ComplaintActions";
import AppealForm from "@/components/complaints/AppealForm";
import { getSessionUser } from "@/lib/auth";
import {
  getComplaintAssignees,
  getComplaints,
  getManagedContracts,
  getOpenJobs,
} from "@/lib/queries";

const statusStyle: Record<string, string> = {
  OPEN: "bg-amber-100 text-amber-700",
  UNDER_REVIEW: "bg-sky-100 text-sky-700",
  WAITING_INFO: "bg-stone-200 text-stone-600",
  ESCALATED: "bg-orange-100 text-orange-700",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-emerald-800 text-white",
  REJECTED: "bg-red-100 text-red-700",
  REFERRED: "bg-violet-100 text-violet-700",
};

const priorityStyle: Record<string, string> = {
  LOW: "bg-stone-100 text-stone-600",
  NORMAL: "bg-sky-100 text-sky-700",
  HIGH: "bg-amber-100 text-amber-700",
  URGENT: "bg-red-100 text-red-700",
};

const statusI18n: Record<string, string> = {
  OPEN: "open",
  UNDER_REVIEW: "underReview",
  WAITING_INFO: "waitingInfo",
  ESCALATED: "escalated",
  RESOLVED: "resolved",
  CLOSED: "closed",
  REJECTED: "rejected",
  REFERRED: "referred",
};
const priorityI18n: Record<string, string> = {
  LOW: "low",
  NORMAL: "normal",
  HIGH: "high",
  URGENT: "urgent",
};

export default async function ComplaintsPage() {
  const store = await cookies();
  const lang = (store.get("lang")?.value as Lang) || "en";
  const t = dictionaries[lang] ?? dictionaries.en;
  const c = t.complaints;
  const user = await getSessionUser();

  const shell =
    user?.role === "EMPLOYER"
      ? employerShell(lang)
      : user?.role === "BROKER"
        ? brokerShell(lang)
        : user?.role === "OFFICER"
          ? verificationShell(lang)
          : user?.role === "SUPPORT_STAFF"
            ? supportStaffShell(lang)
            : workerShell(lang);
  const { nav } = shell;

  const isManager = user?.role === "OFFICER" || user?.role === "BROKER";
  const [complaints, jobs, myContracts, assignees] = await Promise.all([
    user ? getComplaints(user) : Promise.resolve([]),
    getOpenJobs(),
    user ? getManagedContracts(user) : Promise.resolve([]),
    isManager ? getComplaintAssignees() : Promise.resolve([]),
  ]);

  const open = complaints.filter((x) => x.status === "OPEN").length;
  const review = complaints.filter(
    (x) => x.status === "UNDER_REVIEW" || x.status === "WAITING_INFO" || x.status === "ESCALATED"
  ).length;
  const resolved = complaints.filter(
    (x) => x.status === "RESOLVED" || x.status === "CLOSED"
  ).length;

  const statCards = [
    { icon: AlertTriangle, value: open, label: c.statuses.open },
    { icon: Clock, value: review, label: c.statuses.underReview },
    { icon: CheckCircle2, value: resolved, label: c.statuses.resolved },
    { icon: Scale, value: complaints.length, label: c.caseId },
  ];

  return (
    <AppShell
      t={t}
      lang={lang}
      nav={nav}
      active="/complaints"
      title={c.title}
      subtitle={c.subtitle}
      userRole={user?.role ?? ""}
    >
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ icon: Icon, value, label }) => (
          <div
            key={label}
            className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-emerald-950">
              {value}
            </p>
            <p className="text-xs font-medium text-stone-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Submit form */}
      <section className="mt-6">
        <h2 className="mb-3 font-bold text-emerald-950">{c.submitComplaint}</h2>
        <ComplaintForm
          c={c}
          jobs={jobs.map((j) => ({ id: j.id, label: `${j.title} — ${j.displayEmployer}` }))}
          contracts={myContracts.map((ct) => ({
            id: ct.id,
            label: `${ct.contractNumber} — ${ct.worker} / ${ct.jobTitle}`,
          }))}
        />
      </section>

      {/* Complaints table */}
      <section className="mt-6 rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold text-emerald-950">
            {isManager ? c.manageTitle : c.myComplaints}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/60 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <th className="px-5 py-3">{c.caseId}</th>
                <th className="px-5 py-3">{c.category}</th>
                <th className="px-5 py-3">{c.complainant}</th>
                <th className="px-5 py-3">{c.reason}</th>
                <th className="px-5 py-3">{c.jobTitle}</th>
                <th className="px-5 py-3">{c.priority}</th>
                <th className="px-5 py-3">{c.status}</th>
                <th className="px-5 py-3">{c.resolution}</th>
                <th className="px-5 py-3">{c.date}</th>
                {isManager && <th className="px-5 py-3 text-right">{c.updateCase}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {complaints.map((x) => (
                <tr key={x.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-emerald-800">
                    {x.caseId}
                    {x.appealedAt && (
                      <span className="block text-[9px] font-bold text-violet-600">
                        {c.appealed} {x.appealedAt}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                      {c.categories[x.category as keyof typeof c.categories] ?? x.category}
                    </span>
                    {x.contractNo && (
                      <span className="mt-1 block font-mono text-[10px] text-stone-400">
                        {x.contractNo}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-emerald-950">{x.complainant}</p>
                    <p className="text-[10px] text-stone-400">
                      {x.complainantRole} → {x.respondent}
                    </p>
                    {x.assignedTo && (
                      <p className="text-[10px] font-semibold text-sky-600">
                        {c.assignedTo}: {x.assignedTo}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4 text-stone-600">
                    {x.reason}
                    <span className="block max-w-[220px] truncate text-[10px] text-stone-400">
                      {x.details}
                    </span>
                    {(x.evidence || x.evidenceUrl) && (
                      <a
                        href={x.evidenceUrl ?? x.evidence ?? "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-[11px] font-bold text-emerald-700 hover:underline"
                      >
                        📎 View evidence
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{x.jobTitle}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${priorityStyle[x.priority] ?? "bg-stone-100 text-stone-600"}`}
                    >
                      {c[priorityI18n[x.priority] as keyof typeof c.statuses] ?? x.priority}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[x.status] ?? "bg-stone-100 text-stone-600"}`}
                    >
                      {c.statuses[statusI18n[x.status] as keyof typeof c.statuses] ?? x.status}
                    </span>
                  </td>
                  <td className="max-w-[200px] px-5 py-4 text-xs text-stone-600">
                    {x.resolution}
                    {x.investigation && (
                      <span className="block text-[10px] text-stone-400">
                        🔍 {x.investigation}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-stone-500">
                    {x.date}
                    {!isManager &&
                      ["RESOLVED", "CLOSED", "REJECTED"].includes(x.status) &&
                      x.id && (
                        <div className="mt-2">
                          <AppealForm complaintId={x.id} c={c} />
                        </div>
                      )}
                  </td>
                  {isManager && (
                    <td className="px-5 py-4">
                      <ComplaintActions
                        complaintId={x.id}
                        c={c}
                        assignees={assignees}
                      />
                    </td>
                  )}
                </tr>
              ))}
              {complaints.length === 0 && (
                <tr>
                  <td
                    colSpan={isManager ? 9 : 8}
                    className="px-5 py-10 text-center text-sm text-stone-400"
                  >
                    {c.noComplaints}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
