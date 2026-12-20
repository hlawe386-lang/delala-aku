import { prisma } from "@/lib/db";
import { connection } from "next/server";
import type { ApplicationStatus as PrismaApplicationStatus } from "@/generated/prisma/client";
import type { Application, ApplicationStatus, WorkerJob } from "@/lib/worker-data";
import type { Applicant } from "@/lib/employer-data";

export function formatDate(d?: Date | null): string {
  if (!d) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatSalary(min?: number | null, max?: number | null): string {
  const fmt = (n: number) => n.toLocaleString("en-US");
  if (min && max) return `${fmt(min)} - ${fmt(max)} ETB`;
  if (min) return `${fmt(min)} ETB`;
  if (max) return `up to ${fmt(max)} ETB`;
  return "Competitive";
}

function employerName(user?: {
  fullName: string;
  employerProfile?: { companyName: string } | null;
} | null): string {
  return user?.employerProfile?.companyName ?? user?.fullName ?? "Delala";
}

const jobInclude = {
  employer: { include: { employerProfile: true } },
} as const;

export type JobWithEmployer = Awaited<
  ReturnType<typeof getOpenJobs>
>[number];

export async function expireStaleJobs() {
  await connection();
  await prisma.job.updateMany({
    where: { status: "OPEN", deadline: { lt: new Date() } },
    data: { status: "EXPIRED" },
  });
}

export async function getOpenJobs() {
  await expireStaleJobs();
  const jobs = await prisma.job.findMany({
    where: { status: "OPEN" },
    include: jobInclude,
    orderBy: { createdAt: "desc" },
  });
  return jobs.map((j) => ({
    ...j,
    displayEmployer: employerName(j.employer),
    displaySalary: formatSalary(j.salaryMin, j.salaryMax),
    displayDate: formatDate(j.createdAt),
  }));
}

export async function getJobById(id: string) {
  await expireStaleJobs();
  const j = await prisma.job.findUnique({
    where: { id },
    include: jobInclude,
  });
  if (!j) return null;
  return {
    ...j,
    displayEmployer: employerName(j.employer),
    displaySalary: formatSalary(j.salaryMin, j.salaryMax),
    displayDate: formatDate(j.createdAt),
  };
}

export function toWorkerJob(j: JobWithEmployer): WorkerJob {
  return {
    id: j.id,
    jobNumber: j.jobNumber ?? j.id.slice(0, 8).toUpperCase(),
    title: j.title,
    category: j.category ?? j.profession ?? "General",
    employer: j.displayEmployer,
    location: j.location ?? "Axum",
    salary: j.displaySalary,
    posted: j.displayDate,
  };
}

export async function getAppliedJobIds(workerId: string): Promise<Set<string>> {
  const apps = await prisma.application.findMany({
    where: { workerId },
    select: { jobId: true },
  });
  return new Set(apps.map((a) => a.jobId));
}

export async function getMyApplications(workerId: string): Promise<Application[]> {
  const apps = await prisma.application.findMany({
    where: { workerId },
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
    },
    orderBy: { appliedOn: "desc" },
  });
  return apps.map((a) => ({
    id: a.id,
    title: a.job.title,
    employer: employerName(a.job.employer),
    location: a.job.location ?? undefined,
    status: a.status.toLowerCase() as ApplicationStatus,
    appliedOn: formatDate(a.appliedOn),
    startDate: a.startDate ? formatDate(a.startDate) : undefined,
    rejectionReason: a.rejectionReason ?? undefined,
  }));
}

export async function getEmployerApplicants(employerId: string, status?: string) {
  const apps = await prisma.application.findMany({
    where: {
      job: { employerId },
      ...(status ? { status: status as PrismaApplicationStatus } : {}),
    },
    include: {
      job: true,
      worker: { include: { workerProfile: true } },
    },
    orderBy: { appliedOn: "desc" },
  });
  return apps.map(
    (a, i): Applicant & { location: string | null; appId: string; interviewAt: string | null; rejectionReason: string | null } => ({
      appId: a.id,
      id: i + 1,
      name: a.worker.fullName,
      profession: a.worker.workerProfile?.occupation ?? "—",
      experience: a.worker.workerProfile?.experience
        ? `${a.worker.workerProfile.experience} Years`
        : "—",
      appliedOn: formatDate(a.appliedOn),
      status: a.status.toLowerCase() as ApplicationStatus,
      jobTitle: a.job.title,
      location: a.job.location,
      interviewAt: a.interviewAt
        ? a.interviewAt.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
        : null,
      rejectionReason: a.rejectionReason,
    })
  );
}

export async function getEmployerStats(employerId: string) {
  const [applicants, openJobs, hired] = await Promise.all([
    prisma.application.count({ where: { job: { employerId } } }),
    prisma.job.count({ where: { employerId, status: "OPEN" } }),
    prisma.application.count({
      where: { job: { employerId }, status: "HIRED" },
    }),
  ]);
  return { applicants, openJobs, hired };
}

export async function getPendingVerifications() {
  const staleBefore = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  await prisma.verification.updateMany({
    where: { status: { in: ["PENDING", "UNDER_REVIEW"] }, createdAt: { lt: staleBefore } },
    data: { status: "EXPIRED", reviewNote: "Automatically expired — no review within 30 days" },
  });
  const items = await prisma.verification.findMany({
    where: { status: { in: ["PENDING", "UNDER_REVIEW"] } },
    include: {
      user: {
        include: {
          workerProfile: true,
          employerProfile: true,
          brokerProfile: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  return items.map((v) => ({
    id: v.id,
    refNumber: v.refNumber,
    status: v.status,
    reviewNote: v.reviewNote,
    role: v.role,
    name: v.user.fullName,
    detail:
      v.user.workerProfile?.occupation ??
      v.user.employerProfile?.businessType ??
      v.user.brokerProfile?.brokerCode ??
      "—",
    company: v.user.employerProfile?.companyName ?? null,
    photoUrl: v.user.workerProfile?.photoUrl ?? null,
    submitted: formatDate(v.createdAt),
    documents: parseDocList(v.documents),
  }));
}

function parseDocList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((d) => typeof d === "string") : [];
  } catch {
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }
}

export async function getVerificationStats() {
  const [workers, employers, brokers, pendingWorkers, pendingEmployers] =
    await Promise.all([
      prisma.user.count({ where: { role: "WORKER" } }),
      prisma.user.count({ where: { role: "EMPLOYER" } }),
      prisma.user.count({ where: { role: "BROKER" } }),
      prisma.verification.count({
        where: { role: "WORKER", status: "PENDING" },
      }),
      prisma.verification.count({
        where: { role: "EMPLOYER", status: "PENDING" },
      }),
    ]);
  return { workers, employers, brokers, pendingWorkers, pendingEmployers };
}

export async function getWorkerContracts(workerId: string) {
  const contracts = await prisma.contract.findMany({
    where: { application: { workerId } },
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
      application: { include: { worker: true } },
      reviews: {
        include: { reviewer: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { id: "desc" },
  });
  return contracts.map((c) => ({
    id: c.id,
    jobTitle: c.job.title,
    party:
      c.job.employer?.employerProfile?.companyName ??
      c.job.employer?.fullName ??
      "—",
    location: c.job.location ?? "Axum",
    status: c.status,
    signedAt: c.signedAt ? formatDate(c.signedAt) : null,
    terms: c.terms,
    revieweeId: c.job.employerId,
    myReview: c.reviews.find((r) => r.reviewerId === workerId) ?? null,
    reviews: c.reviews,
  }));
}

export async function getEmployerContracts(employerId: string) {
  const contracts = await prisma.contract.findMany({
    where: { job: { employerId } },
    include: {
      job: true,
      application: { include: { worker: { include: { workerProfile: true } } } },
      reviews: {
        include: { reviewer: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { id: "desc" },
  });
  return contracts.map((c) => ({
    id: c.id,
    jobTitle: c.job.title,
    worker: c.application.worker.fullName,
    workerId: c.application.workerId,
    profession: c.application.worker.workerProfile?.occupation ?? "—",
    status: c.status,
    signedAt: c.signedAt ? formatDate(c.signedAt) : null,
    terms: c.terms,
    revieweeId: c.application.workerId,
    myReview: c.reviews.find((r) => r.reviewerId === employerId) ?? null,
    reviews: c.reviews,
  }));
}

export async function getUserRating(userId: string) {
  const reviews = await prisma.review.findMany({
    where: { revieweeId: userId },
    include: { reviewer: { select: { fullName: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;
  return {
    avg: Math.round(avg * 10) / 10,
    count: reviews.length,
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      reviewer: r.reviewer.fullName,
      date: formatDate(r.createdAt),
    })),
  };
}

const REFERRAL_STATUS_KEY: Record<string, string> = {
  PENDING: "pending",
  IN_PROCESS: "inProcess",
  PLACED: "placed",
  HIRED: "hired",
  PAID: "paid",
};

export async function getBrokerReferrals(brokerId: string) {
  const refs = await prisma.referral.findMany({
    where: { brokerId },
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
  return refs.map((r, i) => ({
    id: i + 1,
    refId: r.id,
    refCode: r.refCode ?? `REF-${String(i + 1).padStart(3, "0")}`,
    jobTitle: r.job?.title ?? "—",
    employer: r.employerName ?? employerName(r.job?.employer ?? null),
    worker: r.workerName ?? "—",
    commission: r.commission,
    status: r.status,
    statusKey: REFERRAL_STATUS_KEY[r.status] ?? "pending",
    placementStatus: r.placementStatus,
    interviewAt: r.interviewAt
      ? r.interviewAt.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      : null,
    placedAt: r.placedAt ? formatDate(r.placedAt) : null,
    date: formatDate(r.createdAt),
  }));
}

export async function getReferralWorkerOptions() {
  const users = await prisma.user.findMany({
    where: { role: "WORKER", workerProfile: { isNot: null } },
    include: { workerProfile: true },
    orderBy: { fullName: "asc" },
    take: 200,
  });
  return users.map((u) => ({
    id: u.id,
    label: `${u.fullName}${u.workerProfile?.occupation ? ` — ${u.workerProfile.occupation}` : ""}`,
  }));
}

export async function getBrokerEarnings(brokerId: string) {
  const [refs, payments] = await Promise.all([
    prisma.referral.findMany({
      where: { brokerId },
      select: { commission: true, status: true, createdAt: true },
    }),
    prisma.payment.findMany({
      where: { userId: brokerId, status: "PAID" },
      select: { amount: true, payoutStatus: true, status: true },
    }),
  ]);
  const sum = (list: typeof refs) =>
    list.reduce((s, r) => s + r.commission, 0);
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const total = sum(refs);
  const pending = sum(refs.filter((r) => r.status !== "PAID"));
  const paid = payments
    .filter((p) => p.status === "PAID")
    .reduce((s, p) => s + p.amount, 0);
  const paidOut = payments
    .filter((p) => p.status === "PAID" && p.payoutStatus === "PAID_OUT")
    .reduce((s, p) => s + p.amount, 0);
  return {
    total,
    pending,
    paid: total - pending,
    thisMonth: sum(refs.filter((r) => r.createdAt >= monthStart)),
    count: refs.length,
    received: paid,
    paidOut,
    balance: paid - paidOut,
  };
}

export async function getAllReferrals(brokerId?: string) {
  const refs = await prisma.referral.findMany({
    where: brokerId ? { brokerId } : {},
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
      broker: { select: { fullName: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return refs.map((r, i) => ({
    refId: r.id,
    id: i + 1,
    jobTitle: r.job?.title ?? "—",
    worker: r.workerName ?? "—",
    employer: r.employerName ?? employerName(r.job?.employer ?? null),
    brokerName: r.broker.fullName,
    commission: r.commission,
    statusKey: REFERRAL_STATUS_KEY[r.status] ?? "pending",
    paid: r.status === "PAID",
    date: formatDate(r.createdAt),
  }));
}

export async function getCommissionStats(brokerId?: string) {
  const refs = await prisma.referral.findMany({
    where: brokerId ? { brokerId } : {},
    select: { commission: true, status: true },
  });
  const sum = (list: typeof refs) => list.reduce((s, r) => s + r.commission, 0);
  return {
    totalReferrals: refs.length,
    totalCommission: sum(refs),
    pendingPayment: sum(refs.filter((r) => r.status !== "PAID")),
    paidCommission: sum(refs.filter((r) => r.status === "PAID")),
  };
}

export async function getPaymentHistory(brokerId?: string) {
  const payments = await prisma.payment.findMany({
    where: brokerId ? { userId: brokerId } : {},
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return payments.map((p, i) => ({
    id: i + 1,
    paymentId: p.id,
    code: p.paymentCode ?? `PAY-${String(i + 1).padStart(4, "0")}`,
    date: formatDate(p.paidAt ?? p.createdAt),
    description: p.description ?? "Commission payment",
    amount: `ETB ${p.amount.toLocaleString("en-US")}`,
    status: p.status,
    kind: p.kind ?? "COMMISSION",
    method: p.paymentMethod,
    txnRef: p.txnRef,
    evidenceUrl: p.evidenceUrl,
  }));
}

export async function getBrokerOptions() {
  const brokers = await prisma.user.findMany({
    where: { role: "BROKER" },
    include: { brokerProfile: true },
    orderBy: { createdAt: "asc" },
  });
  return brokers.map((b) => ({
    id: b.id,
    name: `${b.fullName}${b.brokerProfile?.brokerCode ? ` (${b.brokerProfile.brokerCode})` : ""}`,
  }));
}

export async function getPaymentsLedger(opts: {
  brokerId?: string;
  status?: string;
  kind?: string;
  from?: Date;
  to?: Date;
}) {
  const payments = await prisma.payment.findMany({
    where: {
      ...(opts.brokerId ? { userId: opts.brokerId } : {}),
      ...(opts.status ? { status: opts.status } : {}),
      ...(opts.kind ? { kind: opts.kind } : {}),
      ...(opts.from || opts.to
        ? { createdAt: { ...(opts.from ? { gte: opts.from } : {}), ...(opts.to ? { lte: opts.to } : {}) } }
        : {}),
    },
    include: { user: { select: { fullName: true, brokerProfile: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return payments.map((p, i) => ({
    id: p.id,
    code: p.paymentCode ?? `PAY-${String(i + 1).padStart(4, "0")}`,
    date: formatDate(p.paidAt ?? p.createdAt),
    broker: p.user ? `${p.user.fullName}${p.user.brokerProfile?.brokerCode ? ` (${p.user.brokerProfile.brokerCode})` : ""}` : "—",
    description: p.description ?? "—",
    kind: p.kind ?? "COMMISSION",
    amount: p.amount,
    method: p.paymentMethod ?? "—",
    txnRef: p.txnRef ?? "—",
    payer: p.payerName ?? "—",
    status: p.status,
    evidenceUrl: p.evidenceUrl,
    payoutStatus: p.payoutStatus,
    payoutAt: p.payoutAt ? formatDate(p.payoutAt) : null,
    payoutMethod: p.payoutMethod,
  }));
}

export async function getCommissionStatement(brokerId: string) {
  const [broker, payments, refs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: brokerId },
      include: { brokerProfile: true },
    }),
    prisma.payment.findMany({
      where: { userId: brokerId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.referral.findMany({
      where: { brokerId },
      include: { job: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  const totalCommission = refs.reduce((s, r) => s + r.commission, 0);
  const totalPaid = payments.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
  const totalPending = refs.filter((r) => r.status !== "PAID").reduce((s, r) => s + r.commission, 0);
  return {
    brokerName: broker?.fullName ?? "—",
    brokerCode: broker?.brokerProfile?.brokerCode ?? null,
    generated: new Date().toLocaleString(),
    totalReferrals: refs.length,
    totalCommission,
    totalPaid,
    totalPending,
    payments: payments.map((p) => ({
      code: p.paymentCode ?? p.id.slice(0, 8).toUpperCase(),
      date: formatDate(p.paidAt ?? p.createdAt),
      description: p.description ?? "—",
      kind: p.kind ?? "COMMISSION",
      method: p.paymentMethod ?? "—",
      amount: p.amount,
      status: p.status,
    })),
  };
}

export async function getWeeklyCommission(brokerId?: string) {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const refs = await prisma.referral.findMany({
    where: { ...(brokerId ? { brokerId } : {}), createdAt: { gte: since } },
    select: { commission: true, createdAt: true },
  });
  const days: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    days.push(
      refs
        .filter((r) => r.createdAt >= d && r.createdAt < next)
        .reduce((s, r) => s + r.commission, 0)
    );
  }
  return days;
}

export async function getPlatformStats() {
  const [workers, employers, applications, jobs, placements, seekers] = await Promise.all([
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.user.count({ where: { role: "EMPLOYER" } }),
    prisma.application.count(),
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.application.count({ where: { status: "HIRED" } }),
    prisma.user.count({ where: { role: "WORKER", applications: { some: {} } } }),
  ]);
  return { workers, employers, applications, jobs, placements, seekers };
}

export async function getHiringStages(employerId: string) {
  const apps = await prisma.application.findMany({
    where: { job: { employerId } },
    select: { status: true },
  });
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  const applied = apps.length || 1;
  const stages: { key: "applied" | "shortlisted" | "interviewed" | "hired"; count: number }[] = [
    { key: "applied", count: apps.length },
    { key: "shortlisted", count: count("SHORTLISTED") },
    { key: "interviewed", count: count("INTERVIEW") },
    { key: "hired", count: count("HIRED") },
  ];
  return stages.map((s) => ({
    ...s,
    pct: Math.round((s.count / applied) * 100),
  }));
}

// ---- Platform-wide queries (officer/admin tool pages) ----

export async function getEmployerOptions() {
  const employers = await prisma.user.findMany({
    where: { role: "EMPLOYER" },
    include: { employerProfile: true },
    orderBy: { createdAt: "asc" },
  });
  return employers.map((e) => ({
    id: e.id,
    name: e.employerProfile?.companyName ?? e.fullName,
  }));
}

export async function getAllJobs() {
  await expireStaleJobs();
  const jobs = await prisma.job.findMany({
    include: jobInclude,
    orderBy: { createdAt: "desc" },
  });
  return jobs.map((j) => ({
    id: j.id,
    jobNumber: j.jobNumber,
    title: j.title,
    employer: employerName(j.employer),
    location: j.location ?? "Axum",
    deadline: formatDate(j.deadline),
    status: j.status,
  }));
}

export async function getPlatformHiringStages() {
  const apps = await prisma.application.findMany({ select: { status: true } });
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  const stages: { key: "applied" | "shortlisted" | "interviewed" | "hired"; count: number }[] = [
    { key: "applied", count: apps.length },
    { key: "shortlisted", count: count("SHORTLISTED") },
    { key: "interviewed", count: count("INTERVIEW") },
    { key: "hired", count: count("HIRED") },
  ];
  const applied = apps.length || 1;
  return stages.map((s) => ({ ...s, pct: Math.round((s.count / applied) * 100) }));
}

export async function getRecentApplicants() {
  const apps = await prisma.application.findMany({
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
      worker: { include: { workerProfile: true } },
    },
    orderBy: { appliedOn: "desc" },
    take: 8,
  });
  return apps.map((a, i): Applicant & { appId: string; jobId: string; location: string | null; employer: string } => ({
    appId: a.id,
    jobId: a.jobId,
    employer: employerName(a.job.employer),
    id: i + 1,
    name: a.worker.fullName,
    profession: a.worker.workerProfile?.occupation ?? "—",
    experience: a.worker.workerProfile?.experience
      ? `${a.worker.workerProfile.experience} Years`
      : "—",
    appliedOn: formatDate(a.appliedOn),
    status: a.status.toLowerCase() as ApplicationStatus,
    jobTitle: a.job.title,
    location: a.job.location,
  }));
}

export async function getRecruitmentOverview() {
  const [totalJobs, totalApplicants, successfulHires] = await Promise.all([
    prisma.job.count(),
    prisma.application.count(),
    prisma.application.count({ where: { status: "HIRED" } }),
  ]);
  return { totalJobs, totalApplicants, successfulHires };
}

export async function getWeeklyApplications() {
  await connection();
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const apps = await prisma.application.findMany({
    where: { appliedOn: { gte: since } },
    select: { appliedOn: true },
  });
  const days: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    days.push(apps.filter((a) => a.appliedOn >= d && a.appliedOn < next).length);
  }
  return days;
}

export async function getMatchingStats() {
  const [registered, jobs, matched] = await Promise.all([
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.job.count(),
    prisma.application.count(),
  ]);
  return { registered, jobs, matched, success: "92%" };
}

export async function getMatchFunnel() {
  const apps = await prisma.application.findMany({ select: { status: true } });
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  const matched = apps.length || 1;
  const shortlisted = count("SHORTLISTED");
  const interviewed = count("INTERVIEW");
  const pct = (n: number) => Math.round((n / matched) * 100);
  return [
    { key: "matched", count: apps.length, pct: 100 },
    { key: "shortlisted", count: shortlisted, pct: Math.max(pct(shortlisted), 4) },
    { key: "interviews", count: interviewed, pct: Math.max(pct(interviewed), 2) },
  ];
}

export async function getMatchedCandidates() {
  const workers = await prisma.user.findMany({
    where: { role: "WORKER", workerProfile: { isNot: null } },
    include: { workerProfile: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return workers.map((w, i) => ({
    id: i + 1,
    userId: w.id,
    name: w.fullName,
    skills: w.workerProfile?.occupation ?? w.workerProfile?.skills?.split(",")[0] ?? "—",
    score: w.workerProfile?.verified ? 95 : 80,
  }));
}

export async function getSkillsDemand() {
  const profiles = await prisma.workerProfile.findMany({ select: { skills: true } });
  const counts = new Map<string, number>();
  for (const p of profiles) {
    for (const s of (p.skills ?? "").split(",")) {
      const skill = s.trim();
      if (skill) counts.set(skill, (counts.get(skill) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (top.length === 0) return [{ skill: "—", pct: 0 }];
  const max = top[0][1];
  return top.map(([skill, n]) => ({ skill, pct: Math.round((n / max) * 100) }));
}

export async function getApplicationOutcomeDistribution() {
  const apps = await prisma.application.findMany({ select: { status: true } });
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  const total = apps.length || 1;
  const pct = (n: number) => Math.round((n / total) * 100);
  return {
    matched: pct(apps.length - count("HIRED") - count("REJECTED")),
    hired: pct(count("HIRED")),
    pending: pct(count("PENDING") + count("APPLIED") + count("ACTIVE")),
    rejected: pct(count("REJECTED")),
    others: 0,
  };
}

export async function getMatchingActivity() {
  const [apps, jobs] = await Promise.all([
    prisma.application.findMany({
      include: { job: true, worker: true },
      orderBy: { appliedOn: "desc" },
      take: 6,
    }),
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
  ]);
  const items = [
    ...apps.slice(0, 4).map((a) => ({
      id: a.id,
      kind: (a.status === "HIRED" ? "hired" : a.status === "SHORTLISTED" ? "shortlisted" : "job") as
        | "hired"
        | "shortlisted"
        | "job",
      name: a.status === "HIRED" || a.status === "SHORTLISTED" ? a.worker.fullName : a.job.title,
      time: formatDate(a.appliedOn),
    })),
    ...jobs.slice(0, 2).map((j) => ({
      id: `job-${j.id}`,
      kind: "job" as const,
      name: j.title,
      time: formatDate(j.createdAt),
    })),
  ];
  return items.slice(0, 5);
}

export async function getRecruitmentStats() {
  const [totalJobs, openJobs, shortlisted, hired] = await Promise.all([
    prisma.job.count(),
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.application.count({ where: { status: "SHORTLISTED" } }),
    prisma.application.count({ where: { status: "HIRED" } }),
  ]);
  return { totalJobs, openJobs, shortlisted, hired };
}

function tokenOverlap(a: string | null | undefined, b: string | null | undefined): number {
  if (!a || !b) return 0;
  const bt = b.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  if (bt.length === 0) return a.toLowerCase().includes(b.toLowerCase()) ? 1 : 0;
  const at = a.toLowerCase();
  const hits = bt.filter((w) => at.includes(w)).length;
  return hits / bt.length;
}

export async function searchWorkers(opts: {
  name?: string;
  profession?: string;
  skills?: string;
  location?: string;
  minExperience?: number;
  maxExperience?: number;
  availability?: string;
  employmentType?: string;
  verifiedOnly?: boolean;
}) {
  const name = opts.name?.trim();
  const profession = opts.profession?.trim();
  const skills = opts.skills?.trim();
  const location = opts.location?.trim();
  const profiles = await prisma.workerProfile.findMany({
    where: {
      user: {
        role: "WORKER",
        ...(name ? { fullName: { contains: name } } : {}),
      },
      ...(profession
        ? {
            OR: [
              { occupation: { contains: profession } },
              { skills: { contains: profession } },
            ],
          }
        : {}),
      ...(skills ? { skills: { contains: skills } } : {}),
      ...(location ? { location: { contains: location } } : {}),
      ...(opts.minExperience != null ? { experience: { gte: opts.minExperience } } : {}),
      ...(opts.maxExperience != null ? { experience: { lte: opts.maxExperience } } : {}),
      ...(opts.availability ? { availability: opts.availability } : {}),
      ...(opts.employmentType ? { jobType: opts.employmentType } : {}),
      ...(opts.verifiedOnly ? { verified: true } : {}),
    },
    include: { user: true },
    orderBy: { user: { createdAt: "desc" } },
    take: 30,
  });
  return profiles.map((p) => ({
    id: p.id,
    userId: p.userId,
    name: p.user.fullName,
    skills: p.skills ?? p.occupation ?? "—",
    occupation: p.occupation ?? "—",
    location: p.location ?? "—",
    experience: p.experience ?? 0,
    expectedSalary: p.expectedSalary,
    availability: p.availability ?? "—",
    jobType: p.jobType ?? "—",
    verified: p.verified,
    score: p.verified ? 95 : Math.min(90, 70 + (p.experience ?? 0)),
  }));
}

function scoreWorkerForJob(
  p: {
    skills: string | null;
    occupation: string | null;
    experience: number | null;
    expectedSalary: number | null;
    availability: string | null;
    jobType: string | null;
    verified: boolean;
  },
  j: {
    requiredSkills: string | null;
    experienceReq: number | null;
    salaryMax: number | null;
    salaryMin: number | null;
    employmentType: string | null;
  }
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const skillOverlap = Math.max(
    tokenOverlap(p.skills, j.requiredSkills),
    tokenOverlap(p.occupation, j.requiredSkills)
  );
  if (j.requiredSkills) {
    if (skillOverlap >= 0.5) { score += 35; reasons.push("skills match"); }
    else if (skillOverlap > 0) { score += 15; reasons.push("partial skills"); }
  } else {
    score += 20;
    reasons.push("no skill requirement");
  }
  const expReq = j.experienceReq ?? 0;
  const exp = p.experience ?? 0;
  if (exp >= expReq) { score += 25; reasons.push(`experience ${exp}y`); }
  else if (exp >= expReq - 1) { score += 12; reasons.push("near experience"); }
  if (p.expectedSalary != null && j.salaryMax != null) {
    if (p.expectedSalary <= j.salaryMax) { score += 20; reasons.push("salary fits"); }
    else { score += 5; reasons.push("salary above range"); }
  } else {
    score += 10;
  }
  if (p.availability && p.availability !== "NOT_AVAILABLE") { score += 10; reasons.push("available"); }
  if (j.employmentType && p.jobType === j.employmentType) { score += 10; reasons.push("type match"); }
  if (p.verified) { score += 10; reasons.push("verified"); }
  return { score: Math.min(100, score), reasons };
}

export async function getJobMatchCandidates(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { referrals: { select: { workerId: true } } },
  });
  if (!job || job.status !== "OPEN") return { job: null, candidates: [] };
  const referred = new Set(job.referrals.map((r) => r.workerId).filter(Boolean));
  const profiles = await prisma.workerProfile.findMany({
    where: { verified: true },
    include: { user: true },
    take: 100,
  });
  const candidates = profiles
    .map((p) => {
      const { score, reasons } = scoreWorkerForJob(p, job);
      return {
        userId: p.userId,
        name: p.user.fullName,
        occupation: p.occupation ?? "—",
        location: p.location ?? "—",
        experience: p.experience ?? 0,
        expectedSalary: p.expectedSalary,
        availability: p.availability ?? "—",
        score,
        reasons,
        alreadyReferred: referred.has(p.userId),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 15);
  return { job: { id: job.id, title: job.title, jobNumber: job.jobNumber }, candidates };
}

export async function getJobsForWorker(workerId: string) {
  const profile = await prisma.workerProfile.findUnique({ where: { userId: workerId } });
  if (!profile) return [];
  const jobs = await prisma.job.findMany({
    where: { status: "OPEN" },
    include: { employer: { include: { employerProfile: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return jobs
    .map((j) => {
      const { score, reasons } = scoreWorkerForJob(profile, j);
      return {
        id: j.id,
        jobNumber: j.jobNumber,
        title: j.title,
        employer: employerName(j.employer),
        location: j.location ?? "Axum",
        salary: formatSalary(j.salaryMin, j.salaryMax),
        employmentType: j.employmentType,
        score,
        reasons,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

// ---- Activity feeds & remaining pages ----

export async function getBrokerActivity(brokerId: string) {
  const [refs, payments] = await Promise.all([
    prisma.referral.findMany({
      where: { brokerId },
      include: { job: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.payment.findMany({
      where: { userId: brokerId },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);
  const items = [
    ...refs.map((r) => ({
      id: `r-${r.id}`,
      kind: "referral" as const,
      text: `${r.workerName ?? "Worker"} → ${r.job?.title ?? "placement"}`,
      amount: r.commission,
      time: formatDate(r.createdAt),
      ts: r.createdAt.getTime(),
    })),
    ...payments.map((p) => ({
      id: `p-${p.id}`,
      kind: "payment" as const,
      text: p.description ?? "Commission payment",
      amount: p.amount,
      time: formatDate(p.paidAt ?? p.createdAt),
      ts: (p.paidAt ?? p.createdAt).getTime(),
    })),
  ];
  return items.sort((a, b) => b.ts - a.ts).slice(0, 6);
}

export async function getEmployerActivity(employerId: string) {
  const [apps, contracts] = await Promise.all([
    prisma.application.findMany({
      where: { job: { employerId } },
      include: { job: true, worker: true },
      orderBy: { appliedOn: "desc" },
      take: 10,
    }),
    prisma.contract.findMany({
      where: { job: { employerId }, signedAt: { not: null } },
      include: { job: true, application: { include: { worker: true } } },
      orderBy: { signedAt: "desc" },
      take: 10,
    }),
  ]);
  const items = [
    ...apps.map((a) => ({
      id: `a-${a.id}`,
      kind:
        a.status === "HIRED"
          ? ("hired" as const)
          : a.status === "SHORTLISTED"
            ? ("shortlisted" as const)
            : a.status === "INTERVIEW"
              ? ("interview" as const)
              : ("applied" as const),
      text: `${a.worker.fullName} — ${a.job.title}`,
      time: formatDate(a.appliedOn),
      ts: a.appliedOn.getTime(),
    })),
    ...contracts.map((c) => ({
      id: `c-${c.id}`,
      kind: "contract" as const,
      text: `${c.application.worker.fullName} — ${c.job.title}`,
      time: formatDate(c.signedAt),
      ts: (c.signedAt ?? c.application.appliedOn).getTime(),
    })),
  ];
  return items.sort((a, b) => b.ts - a.ts).slice(0, 6);
}

export async function getWorkerNotifications(workerId: string) {
  const apps = await prisma.application.findMany({
    where: { workerId },
    include: { job: true },
    orderBy: { appliedOn: "desc" },
    take: 8,
  });
  return apps.map((a) => ({
    id: a.id,
    kind: a.status === "HIRED" ? "hired" : a.status === "REJECTED" ? "rejected" : "update",
    text: `${a.job.title} — ${a.status.toLowerCase()}`,
    time: formatDate(a.appliedOn),
  }));
}

export async function getVerificationActivity() {
  const items = await prisma.verification.findMany({
    where: { status: { not: "PENDING" } },
    include: { user: { include: { employerProfile: true, workerProfile: true } } },
    orderBy: { reviewedAt: "desc" },
    take: 6,
  });
  return items.map((v) => ({
    id: v.id,
    kind: v.status === "APPROVED" ? ("approved" as const) : ("rejected" as const),
    name:
      v.user.employerProfile?.companyName ??
      v.user.workerProfile?.occupation ??
      v.user.fullName,
    actor: "Officer",
    time: formatDate(v.reviewedAt ?? v.createdAt),
  }));
}

export async function getVerificationList(status?: "PENDING" | "APPROVED" | "REJECTED", role?: string) {
  const items = await prisma.verification.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(role ? { role: role as "WORKER" | "EMPLOYER" | "BROKER" } : {}),
    },
    include: {
      user: { include: { workerProfile: true, employerProfile: true, brokerProfile: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return items.map((v) => ({
    id: v.id,
    refNumber: v.refNumber,
    reviewNote: v.reviewNote,
    role: v.role,
    name: v.user.fullName,
    detail:
      v.user.workerProfile?.occupation ??
      v.user.employerProfile?.businessType ??
      v.user.brokerProfile?.brokerCode ??
      "—",
    company: v.user.employerProfile?.companyName ?? null,
    submitted: formatDate(v.createdAt),
    status: v.status,
  }));
}

export async function getEmployerJobs(employerId: string) {
  await expireStaleJobs();
  const jobs = await prisma.job.findMany({
    where: { employerId },
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });
  return jobs.map((j) => ({
    id: j.id,
    jobNumber: j.jobNumber,
    title: j.title,
    location: j.location ?? "Axum",
    salary: formatSalary(j.salaryMin, j.salaryMax),
    deadline: formatDate(j.deadline),
    status: j.status,
    applicants: j._count.applications,
  }));
}

export async function getBrokerPayments(brokerId: string) {
  const payments = await prisma.payment.findMany({
    where: { userId: brokerId },
    orderBy: { createdAt: "desc" },
  });
  return payments.map((p) => ({
    id: p.id,
    date: formatDate(p.paidAt ?? p.createdAt),
    description: p.description ?? "Commission payment",
    amount: `ETB ${p.amount.toLocaleString("en-US")}`,
    status: p.status === "PAID" ? "paid" : "pending",
  }));
}

export async function getBrokerContracts(brokerId: string) {
  const contracts = await prisma.contract.findMany({
    where: { job: { referrals: { some: { brokerId } } } },
    include: {
      job: true,
      application: { include: { worker: true } },
    },
    orderBy: { signedAt: "desc" },
  });
  return contracts.map((c) => ({
    id: c.id,
    worker: c.application.worker.fullName,
    jobTitle: c.job.title,
    status: c.status,
    signedAt: c.signedAt ? formatDate(c.signedAt) : null,
  }));
}

export async function getPublicEmployers() {
  const users = await prisma.user.findMany({
    where: { role: "EMPLOYER", employerProfile: { isNot: null } },
    include: { employerProfile: true },
    orderBy: { createdAt: "desc" },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.employerProfile?.companyName ?? u.fullName,
    type: u.employerProfile?.businessType ?? "—",
    location: u.employerProfile?.address ?? "Axum",
    verified: u.employerProfile?.verified ?? false,
  }));
}

export async function getWorkerPublicProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId, role: "WORKER" },
    include: { workerProfile: true },
  });
  if (!user?.workerProfile) return null;
  const p = user.workerProfile;
  return {
    name: user.fullName,
    phone: user.phone,
    occupation: p.occupation ?? "—",
    skills: p.skills ?? "—",
    location: p.location ?? "—",
    experience: p.experience ?? 0,
    verified: p.verified,
    status: p.status,
    education: p.education ?? null,
    expectedSalary: p.expectedSalary ?? null,
    jobType: p.jobType ?? null,
    availability: p.availability ?? null,
    kebele: p.kebele ?? null,
    memberSince: formatDate(user.createdAt),
  };
}

// ---- Contract management (interface 9) ----

export async function getManagedContracts(user: { id: string; role: string }) {
  // Auto-expire contracts past their end date
  await prisma.contract.updateMany({
    where: {
      endDate: { lt: new Date() },
      status: { in: ["SIGNED", "ISSUED", "PENDING_SIGNATURE", "AWAITING_SIGNATURE"] },
    },
    data: { status: "EXPIRED" },
  });
  const where =
    user.role === "WORKER"
      ? { application: { workerId: user.id } }
      : user.role === "EMPLOYER"
        ? { job: { employerId: user.id } }
        : {};
  const contracts = await prisma.contract.findMany({
    where,
    include: {
      application: { include: { worker: true } },
      job: { include: { employer: { include: { employerProfile: true } } } },
      amendments: { orderBy: { createdAt: "desc" }, take: 5 },
    },
    orderBy: { application: { appliedOn: "desc" } },
  });
  const brokerIds = [...new Set(contracts.map((c) => c.brokerId).filter(Boolean))] as string[];
  const brokers = brokerIds.length
    ? await prisma.user.findMany({ where: { id: { in: brokerIds } }, select: { id: true, fullName: true } })
    : [];
  const brokerName = new Map(brokers.map((b) => [b.id, b.fullName]));
  const expiringSoon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return contracts.map((c) => ({
    id: c.id,
    contractNumber: c.contractNumber ?? c.id.slice(0, 8).toUpperCase(),
    applicationId: c.applicationId,
    worker: c.application.worker.fullName,
    workerId: c.application.workerId,
    employer: employerName(c.job.employer),
    jobTitle: c.job.title,
    jobLocation: c.job.location ?? "Axum",
    salary: c.salary ?? (c.job.salaryMin ?? c.job.salaryMax ?? null),
    contractType: c.contractType ?? "—",
    jobType: c.jobType ?? "—",
    salaryType: c.salaryType ?? "—",
    duration: c.duration ?? "—",
    workingHours: c.workingHours ?? "—",
    startDate: c.startDate ? formatDate(c.startDate) : null,
    endDate: c.endDate ? formatDate(c.endDate) : null,
    probation: c.probation ?? null,
    benefits: c.benefits ?? null,
    leavePolicy: c.leavePolicy ?? null,
    employerDuties: c.employerDuties ?? null,
    employeeDuties: c.employeeDuties ?? null,
    terminationClause: c.terminationClause ?? null,
    disputeClause: c.disputeClause ?? null,
    responsibilities: c.responsibilities ?? c.terms ?? "—",
    brokerDuty: c.brokerDuty ?? "—",
    brokerName: c.brokerId ? brokerName.get(c.brokerId) ?? "—" : null,
    placementId: c.placementId,
    signedDocUrl: c.signedDocUrl,
    amendments: c.amendments.map((a) => ({ id: a.id, note: a.note, date: formatDate(a.createdAt) })),
    expiringSoon: Boolean(c.endDate && c.endDate > new Date() && c.endDate < expiringSoon && c.status === "SIGNED"),
    status: c.status,
    workerSigned: Boolean(c.workerSignedAt),
    employerSigned: Boolean(c.employerSignedAt),
    signedAt: c.signedAt ? formatDate(c.signedAt) : null,
  }));
}

export async function getContractableApplications(user: { id: string; role: string }) {
  const where =
    user.role === "EMPLOYER"
      ? { status: "HIRED" as const, job: { employerId: user.id }, contract: null }
      : { status: "HIRED" as const, contract: null };
  const apps = await prisma.application.findMany({
    where,
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
      worker: true,
    },
    orderBy: { appliedOn: "desc" },
  });
  return apps.map((a) => ({
    id: a.id,
    worker: a.worker.fullName,
    jobTitle: a.job.title,
    employer: employerName(a.job.employer),
  }));
}

export async function getBrokersForContract() {
  const brokers = await prisma.user.findMany({
    where: { role: "BROKER", isActive: true },
    include: { brokerProfile: true },
    orderBy: { fullName: "asc" },
  });
  return brokers.map((b) => ({
    id: b.id,
    label: `${b.fullName}${b.brokerProfile?.brokerCode ? ` (${b.brokerProfile.brokerCode})` : ""}`,
  }));
}

// ---- Complaints & disputes (interface 10) ----

export async function getComplaints(user: { id: string; role: string }) {
  const isManager = user.role === "OFFICER" || user.role === "BROKER";
  const items = await prisma.complaint.findMany({
    where: isManager ? {} : { userId: user.id },
    include: {
      user: { include: { workerProfile: true, employerProfile: true, brokerProfile: true } },
      job: true,
      assignedTo: { select: { fullName: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  const contractIds = [...new Set(items.map((c) => c.contractId).filter(Boolean))] as string[];
  const contracts = contractIds.length
    ? await prisma.contract.findMany({
        where: { id: { in: contractIds } },
        select: { id: true, contractNumber: true },
      })
    : [];
  const contractNo = new Map(contracts.map((ct) => [ct.id, ct.contractNumber ?? ct.id.slice(0, 8)]));

  return items.map((c) => ({
    id: c.id,
    caseId: c.caseId,
    complainant:
      c.user.employerProfile?.companyName ??
      c.user.workerProfile?.occupation ??
      c.user.fullName,
    complainantRole: c.role,
    respondent: c.respondent ?? "—",
    jobTitle: c.job?.title ?? "—",
    category: c.category,
    contractNo: c.contractId ? contractNo.get(c.contractId) ?? "—" : null,
    reason: c.reason,
    details: c.details ?? "—",
    evidence: c.evidence ?? null,
    evidenceUrl: c.evidenceUrl ?? null,
    priority: c.priority,
    status: c.status,
    investigation: c.investigation ?? null,
    resolution: c.resolution ?? "—",
    assignedTo: c.assignedTo?.fullName ?? null,
    appealedAt: c.appealedAt ? formatDate(c.appealedAt) : null,
    date: formatDate(c.createdAt),
  }));
}

export async function getComplaintAssignees() {
  const users = await prisma.user.findMany({
    where: { role: { in: ["OFFICER", "BROKER"] }, isActive: true },
    orderBy: { fullName: "asc" },
  });
  return users.map((u) => ({ id: u.id, label: `${u.fullName} (${u.role})` }));
}

// ---- Messaging, notifications & support (interface 11) ----

export async function getMessageContacts(userId: string) {
  const users = await prisma.user.findMany({
    where: { id: { not: userId } },
    include: { workerProfile: true, employerProfile: true },
    orderBy: { fullName: "asc" },
    take: 100,
  });
  return users.map((u) => ({
    id: u.id,
    name: u.employerProfile?.companyName ?? u.fullName,
    role: u.role,
    sub: u.employerProfile?.companyName ?? u.workerProfile?.occupation ?? u.fullName,
  }));
}

export async function getConversations(userId: string) {
  const blocks = await prisma.userBlock.findMany({
    where: { blockerId: userId },
    select: { blockedId: true },
  });
  const blockedIds = new Set(blocks.map((b) => b.blockedId));
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { recipientId: userId }],
      AND: [
        { sender: { id: { notIn: [...blockedIds] } } },
        { recipient: { id: { notIn: [...blockedIds] } } },
      ],
    },
    include: {
      sender: { include: { workerProfile: true, employerProfile: true } },
      recipient: { include: { workerProfile: true, employerProfile: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  const blockedUsers = await prisma.userBlock.findMany({
    where: { blockerId: userId },
    include: { blocked: { select: { id: true, fullName: true } } },
  });
  const map = new Map<string, { otherId: string; name: string; role: string; last: string; lastAt: Date; unread: number }>();
  for (const m of messages) {
    const other = m.senderId === userId ? m.recipient : m.sender;
    const existing = map.get(other.id);
    const name =
      other.employerProfile?.companyName ?? other.workerProfile?.occupation ?? other.fullName;
    const unread = !m.read && m.recipientId === userId ? 1 : 0;
    const preview = m.body.startsWith("VCALL:") ? "📹 Video call" : m.body;
    if (!existing) {
      map.set(other.id, { otherId: other.id, name, role: other.role, last: preview, lastAt: m.createdAt, unread });
    } else {
      existing.unread += unread;
    }
  }
  return {
    conversations: [...map.values()].sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime()),
    blocked: blockedUsers.map((b) => ({ id: b.blocked.id, name: b.blocked.fullName })),
  };
}

export async function getThread(userId: string, otherId: string) {
  // Mark incoming as delivered+read
  await prisma.message.updateMany({
    where: { senderId: otherId, recipientId: userId, read: false },
    data: { read: true, deliveredAt: new Date() },
  });
  return prisma.message.findMany({
    where: {
      OR: [
        { senderId: userId, recipientId: otherId },
        { senderId: otherId, recipientId: userId },
      ],
    },
    include: {
      sender: { include: { workerProfile: true, employerProfile: true } },
    },
    orderBy: { createdAt: "asc" },
    take: 200,
  });
}

export async function getNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getUnreadNotificationCount(userId: string) {
  return prisma.notification.count({ where: { userId, read: false } });
}

export async function getTickets(user: { id: string; role: string }) {
  const isManager = ["OFFICER", "BROKER", "SUPPORT_STAFF"].includes(user.role);
  const tickets = await prisma.supportTicket.findMany({
    where: isManager ? {} : { userId: user.id },
    include: {
      user: { include: { workerProfile: true, employerProfile: true } },
      assignedTo: { select: { fullName: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return tickets.map((t) => ({
    ...t,
    userName:
      t.user.employerProfile?.companyName ?? t.user.workerProfile?.occupation ?? t.user.fullName,
    assignedName: t.assignedTo?.fullName ?? null,
  }));
}

export async function getFeedbackStats() {
  const [count, avg] = await Promise.all([
    prisma.feedback.count(),
    prisma.feedback.aggregate({ _avg: { rating: true } }),
  ]);
  return { count, avgRating: avg._avg.rating ?? 0 };
}

// ---- Reports & analytics (interface 12) ----

export async function getReportData(
  user: { id: string; role: string },
  opts: { from?: Date; to?: Date; brokerId?: string } = {}
) {
  const isOfficer = user.role === "OFFICER";
  const isBroker = user.role === "BROKER";
  const scopeEmployer = user.role === "EMPLOYER" ? { employerId: user.id } : {};
  const scopeBroker =
    opts.brokerId && isOfficer
      ? { brokerId: opts.brokerId }
      : isBroker
        ? { brokerId: user.id }
        : {};
  const dateWhere =
    opts.from || opts.to
      ? {
          createdAt: {
            ...(opts.from ? { gte: opts.from } : {}),
            ...(opts.to ? { lte: opts.to } : {}),
          },
        }
      : {};
  const appWhere =
    user.role === "WORKER"
      ? { workerId: user.id }
      : user.role === "EMPLOYER"
        ? { job: { employerId: user.id } }
        : {};

  const [
    workers, employers, jobs, openJobs, applications, hiredApps,
    pendingVerifications, verifiedWorkers, referrals, paidReferrals,
    payments, signedContracts, contractsTotal,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.user.count({ where: { role: "EMPLOYER" } }),
    prisma.job.count({ where: scopeEmployer }),
    prisma.job.count({ where: { ...scopeEmployer, status: "OPEN" } }),
    prisma.application.count({ where: { ...appWhere, ...dateWhere } }),
    prisma.application.count({
      where: { status: "HIRED", ...appWhere, ...dateWhere },
    }),
    isOfficer ? prisma.verification.count({ where: { status: "PENDING" } }) : Promise.resolve(0),
    prisma.workerProfile.count({ where: { verified: true } }),
    prisma.referral.findMany({
      where: { ...scopeBroker, ...dateWhere },
      include: {
        broker: { select: { fullName: true } },
        worker: { select: { fullName: true } },
        job: { select: { title: true } },
      },
    }),
    prisma.referral.count({ where: { ...scopeBroker, status: "PAID", ...dateWhere } }),
    prisma.payment.findMany({
      where: { ...(isOfficer || isBroker ? {} : { userId: user.id }), ...dateWhere },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.contract.count({
      where: {
        status: "SIGNED",
        ...(user.role === "WORKER" ? { application: { workerId: user.id } } : {}),
        ...(user.role === "EMPLOYER" ? { job: { employerId: user.id } } : {}),
        ...dateWhere,
      },
    }),
    prisma.contract.count({
      where:
        user.role === "WORKER" ? { application: { workerId: user.id } }
        : user.role === "EMPLOYER" ? { job: { employerId: user.id } }
        : {},
    }),
  ]);

  const totalCommission = referrals.reduce((s, r) => s + r.commission, 0);
  const paidAmount = payments.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
  const pendingAmount = referrals.filter((r) => r.status !== "PAID").reduce((s, r) => s + r.commission, 0);

  // applications by status
  const statusGroups = await prisma.application.groupBy({
    by: ["status"],
    where: { ...appWhere, ...dateWhere },
    _count: { _all: true },
  });

  // monthly trend (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  const monthlyApps = await prisma.application.groupBy({
    by: ["appliedOn"],
    where: { ...appWhere, appliedOn: { gte: sixMonthsAgo } },
    _count: { _all: true },
  });
  const monthlyMap = new Map<string, number>();
  for (const g of monthlyApps) {
    const key = `${g.appliedOn.getFullYear()}-${String(g.appliedOn.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + g._count._all);
  }
  const monthlyTrend: { month: string; count: number }[] = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    monthlyTrend.push({ month: key, count: monthlyMap.get(key) ?? 0 });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  // top jobs by applications
  const jobApps = await prisma.job.findMany({
    where: scopeEmployer,
    include: { _count: { select: { applications: true } }, employer: { include: { employerProfile: true } } },
    orderBy: { applications: { _count: "desc" } },
    take: 8,
  });

  return {
    workers: isOfficer || isBroker ? workers : null,
    employers: isOfficer || isBroker ? employers : null,
    jobs,
    openJobs,
    applications,
    hiredApps,
    pendingVerifications,
    verifiedWorkers,
    totalReferrals: referrals.length,
    paidReferrals,
    totalCommission,
    paidAmount,
    pendingAmount,
    signedContracts,
    contractsTotal,
    statusGroups: statusGroups.map((g) => ({ status: g.status, count: g._count._all })),
    topJobs: jobApps.map((j) => ({
      id: j.id,
      title: j.title,
      employer: j.employer?.employerProfile?.companyName ?? j.employer?.fullName ?? "—",
      count: j._count.applications,
    })),
    recentPayments: payments.map((p) => ({
      id: p.id,
      amount: p.amount,
      description: p.description ?? "—",
      status: p.status,
      kind: p.kind,
      method: p.paymentMethod,
      paymentCode: p.paymentCode,
      date: formatDate(p.createdAt),
    })),
    monthlyTrend,
    referralsDetail: referrals.map((r) => ({
      id: r.id,
      refCode: r.refCode,
      worker: r.worker?.fullName ?? "—",
      job: r.job?.title ?? "—",
      broker: r.broker?.fullName ?? "—",
      commission: r.commission,
      status: r.status,
      date: formatDate(r.createdAt),
    })),
  };
}

export async function getBrokersForReports() {
  return prisma.user.findMany({
    where: { role: "BROKER", isActive: true },
    select: { id: true, fullName: true },
    orderBy: { fullName: "asc" },
  });
}

// ---- Administration (interface 13) ----

export async function getAdminData() {
  const [users, auditLogs] = await Promise.all([
    prisma.user.findMany({
      include: {
        workerProfile: true,
        employerProfile: true,
        verification: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.auditLog.findMany({
      include: { actor: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const byRole = { WORKER: 0, EMPLOYER: 0, BROKER: 0, OFFICER: 0, SUPPORT_STAFF: 0 } as Record<string, number>;
  for (const u of users) byRole[u.role] = (byRole[u.role] ?? 0) + 1;

  return {
    users: users.map((u) => ({
      id: u.id,
      name: u.employerProfile?.companyName ?? u.fullName,
      phone: u.phone,
      role: u.role,
      verified:
        (u.role === "WORKER" ? u.workerProfile?.verified
        : u.role === "EMPLOYER" ? u.employerProfile?.verified
        : null) ?? null,
      verificationStatus: u.verification?.status ?? null,
      isActive: u.isActive,
      suspendReason: u.suspendReason,
      failedLogins: u.failedLoginAttempts,
      lockedUntil: u.lockedUntil ? u.lockedUntil.toISOString() : null,
      phoneVerified: u.phoneVerified,
      lastLogin: u.lastLoginAt ? u.lastLoginAt.toLocaleString() : null,
      joined: formatDate(u.createdAt),
    })),
    byRole,
    total: users.length,
    auditLogs: auditLogs.map((l) => ({
      id: l.id,
      action: l.action,
      entity: l.entity ?? "—",
      detail: l.detail ?? "—",
      actor: l.actor?.fullName ?? "System",
      time: l.createdAt.toLocaleString(),
    })),
  };
}

// ---- System management (interface 14) ----

export async function getSystemData() {
  const [
    users, jobs, applications, contracts, referrals, payments,
    complaints, tickets, messages, notifications, feedbacks, verifications, auditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.job.count(),
    prisma.application.count(),
    prisma.contract.count(),
    prisma.referral.count(),
    prisma.payment.count(),
    prisma.complaint.count(),
    prisma.supportTicket.count(),
    prisma.message.count(),
    prisma.notification.count(),
    prisma.feedback.count(),
    prisma.verification.count(),
    prisma.auditLog.count(),
  ]);
  const openJobs = await prisma.job.count({ where: { status: "OPEN" } });
  const recentActivity = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return {
    tables: {
      users, jobs, applications, contracts, referrals, payments,
      complaints, tickets, messages, notifications, feedbacks,
      verifications, auditLogs,
    },
    openJobs,
    recentActivity: recentActivity.map((l) => ({
      id: l.id,
      action: l.action,
      actor: l.actor?.fullName ?? "System",
      time: l.createdAt.toLocaleString(),
    })),
  };
}

// ---- Local labor management (interface 15) ----

export async function getLaborData(opts: { from?: Date; to?: Date } = {}) {
  const dateWhere =
    opts.from || opts.to
      ? {
          createdAt: {
            ...(opts.from ? { gte: opts.from } : {}),
            ...(opts.to ? { lte: new Date((opts.to as Date).getTime() + 86400000) } : {}),
          },
        }
      : {};
  const appDateWhere =
    opts.from || opts.to
      ? {
          appliedOn: {
            ...(opts.from ? { gte: opts.from } : {}),
            ...(opts.to ? { lte: new Date((opts.to as Date).getTime() + 86400000) } : {}),
          },
        }
      : {};
  const [
    jobsByLocation, jobsByStatus, topProfessions, brokerStats, compliance, totals,
    jobsByProfession, monthlyApps,
  ] =
    await Promise.all([
      prisma.job.groupBy({ by: ["location"], _count: { _all: true }, orderBy: { _count: { location: "desc" } } }),
      prisma.job.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.workerProfile.groupBy({ by: ["occupation"], _count: { _all: true }, orderBy: { _count: { occupation: "desc" } }, take: 10 }),
      prisma.referral.groupBy({ by: ["brokerId"], _sum: { commission: true }, _count: { _all: true } }),
      prisma.verification.groupBy({ by: ["status"], _count: { _all: true } }),
      Promise.all([
        prisma.user.count({ where: { role: "WORKER" } }),
        prisma.user.count({ where: { role: "EMPLOYER" } }),
        prisma.user.count({ where: { role: "BROKER" } }),
        prisma.job.count(),
        prisma.application.count({ where: appDateWhere }),
        prisma.contract.count({ where: { status: "SIGNED" } }),
      ]),
      prisma.job.groupBy({
        by: ["profession"],
        where: { status: { in: ["OPEN", "ACTIVE", "FILLED"] } },
        _count: { _all: true },
        orderBy: { _count: { profession: "desc" } },
        take: 12,
      }),
      prisma.application.groupBy({
        by: ["appliedOn"],
        where: appDateWhere,
        _count: true,
      }),
    ]);

  const brokerUsers = await prisma.user.findMany({
    where: { id: { in: brokerStats.map((b) => b.brokerId) } },
    select: { id: true, fullName: true },
  });
  const nameOf = (id: string) => brokerUsers.find((u) => u.id === id)?.fullName ?? "Unknown";

  // Demand vs supply: merge job demand (profession) with worker supply (occupation)
  const supplyMap = new Map(topProfessions.map((p) => [p.occupation ?? "—", p._count._all]));
  const demandVsSupply = jobsByProfession.map((j) => {
    const demand = j._count._all;
    const supply = supplyMap.get(j.profession ?? "—") ?? 0;
    return {
      profession: j.profession ?? "—",
      demand,
      supply,
      gap: demand - supply,
    };
  });

  // Monthly application trend (last 6 months)
  const sixAgo = new Date();
  sixAgo.setMonth(sixAgo.getMonth() - 5);
  sixAgo.setDate(1);
  const monthlyMap = new Map<string, number>();
  for (const g of monthlyApps) {
    if (!g.appliedOn || g.appliedOn < sixAgo) continue;
    const key = `${g.appliedOn.getFullYear()}-${String(g.appliedOn.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + g._count);
  }
  const monthlyTrend: { month: string; count: number }[] = [];
  const cursor = new Date(sixAgo);
  for (let i = 0; i < 6; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    monthlyTrend.push({ month: key, count: monthlyMap.get(key) ?? 0 });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return {
    jobsByLocation: jobsByLocation.map((j) => ({ location: j.location ?? "—", count: j._count._all })),
    jobsByStatus: jobsByStatus.map((j) => ({ status: j.status, count: j._count._all })),
    jobsByProfession: jobsByProfession.map((j) => ({ profession: j.profession ?? "—", count: j._count._all })),
    topProfessions: topProfessions.map((p) => ({ occupation: p.occupation ?? "—", count: p._count._all })),
    demandVsSupply,
    monthlyTrend,
    brokerPerformance: brokerStats
      .map((b) => ({ name: nameOf(b.brokerId), referrals: b._count._all, commission: b._sum.commission ?? 0 }))
      .sort((a, b) => b.commission - a.commission),
    compliance: compliance.map((c) => ({ status: c.status, count: c._count._all })),
    totals: {
      workers: totals[0], employers: totals[1], brokers: totals[2],
      jobs: totals[3], applications: totals[4], signedContracts: totals[5],
    },
  };
}

export async function getEmployerPayments(userId: string) {
  const referrals = await prisma.referral.findMany({
    where: { job: { employerId: userId } },
    include: { job: true, broker: true },
    orderBy: { createdAt: "desc" },
  });
  return referrals.map((r) => ({
    id: r.id,
    worker: r.workerName ?? "—",
    job: r.job?.title ?? "—",
    broker: r.broker?.fullName ?? "—",
    commission: r.commission,
    status: r.status,
    date: formatDate(r.createdAt),
  }));
}

// ---- Main Dashboard (interface 1) ----

export interface DashboardFilter {
  from?: Date;
  to?: Date;
  category?: string;
}

export async function getAdminDashboard(userId: string, filter: DashboardFilter = {}) {
  const jobWhere: Record<string, unknown> = {};
  if (filter.category) {
    jobWhere.OR = [
      { profession: { contains: filter.category } },
      { category: { contains: filter.category } },
      { department: { contains: filter.category } },
    ];
  }
  if (filter.from || filter.to) {
    jobWhere.createdAt = {
      ...(filter.from ? { gte: filter.from } : {}),
      ...(filter.to ? { lt: new Date(filter.to.getTime() + 86400000) } : {}),
    };
  }
  const appWhere: Record<string, unknown> = {};
  if (filter.from || filter.to) {
    appWhere.appliedOn = {
      ...(filter.from ? { gte: filter.from } : {}),
      ...(filter.to ? { lt: new Date(filter.to.getTime() + 86400000) } : {}),
    };
  }
  if (Object.keys(jobWhere).length) appWhere.job = jobWhere;

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    workers, employers, brokers,
    activeJobs, totalJobs,
    applications, placements,
    pendingVerifications,
    pendingWorkers, pendingEmployers, pendingBrokers,
    activeAccounts, inactiveAccounts,
    todayPostings, monthJobs, monthApplications, monthPlacements,
    openComplaints, openTickets,
    commissionAgg, paidAgg,
    recentActivity, recentNotifications,
    recentJobs,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.user.count({ where: { role: "EMPLOYER" } }),
    prisma.user.count({ where: { role: "BROKER" } }),
    prisma.job.count({ where: { ...jobWhere, status: "OPEN" } }),
    prisma.job.count({ where: jobWhere }),
    prisma.application.count({ where: appWhere }),
    prisma.application.count({ where: { ...appWhere, status: "HIRED" } }),
    prisma.verification.count({ where: { status: "PENDING" } }),
    prisma.verification.count({ where: { role: "WORKER", status: "PENDING" } }),
    prisma.verification.count({ where: { role: "EMPLOYER", status: "PENDING" } }),
    prisma.verification.count({ where: { role: "BROKER", status: "PENDING" } }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.job.count({ where: { ...jobWhere, createdAt: { gte: todayStart } } }),
    prisma.job.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.application.count({ where: { appliedOn: { gte: monthStart } } }),
    prisma.application.count({ where: { status: "HIRED", appliedOn: { gte: monthStart } } }),
    prisma.complaint.count({ where: { status: { in: ["OPEN", "UNDER_REVIEW"] } } }),
    prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS", "ASSIGNED"] } } }),
    prisma.referral.aggregate({ _sum: { commission: true } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { actor: { select: { fullName: true } } },
    }),
    prisma.notification.findMany({
      where: { userId, read: false },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.job.findMany({
      where: { ...jobWhere, status: "OPEN" },
      include: { employer: { include: { employerProfile: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const pendingCommission = await prisma.referral.aggregate({
    _sum: { commission: true },
    where: { status: "PENDING" },
  });
  const pendingPayments = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { status: "PENDING" },
  });

  return {
    totals: {
      workers, employers, brokers, activeJobs, totalJobs,
      applications, placements,
      pendingVerifications,
      pendingWorkers, pendingEmployers, pendingBrokers,
      activeAccounts, inactiveAccounts,
      todayPostings, monthJobs, monthApplications, monthPlacements,
      openComplaints, openTickets,
    },
    commissions: {
      total: commissionAgg._sum.commission ?? 0,
      pending: pendingCommission._sum.commission ?? 0,
      pendingPayments: pendingPayments._sum.amount ?? 0,
      paid: paidAgg._sum.amount ?? 0,
    },
    recentActivity: recentActivity.map((a) => ({
      id: a.id,
      actor: a.actor?.fullName ?? "System",
      action: a.action,
      entity: a.entity,
      detail: a.detail,
      time: a.createdAt,
    })),
    alerts: recentNotifications.map((n) => ({
      id: n.id,
      text: n.text,
      link: n.link,
      time: n.createdAt,
    })),
    recentJobs: recentJobs.map((j) => ({
      id: j.id,
      title: j.title,
      employer: employerName(j.employer),
      location: j.location ?? "Axum",
      salary: formatSalary(j.salaryMin, j.salaryMax),
      posted: formatDate(j.createdAt),
    })),
  };
}

export async function getEmployerJobForEdit(jobId: string, employerId: string) {
  const j = await prisma.job.findFirst({
    where: { id: jobId, employerId },
  });
  if (!j) return null;
  return {
    title: j.title,
    profession: j.profession ?? j.category ?? "",
    department: j.department ?? "",
    location: j.location ?? "Axum",
    requiredWorkers: j.requiredWorkers ?? 0,
    requiredSkills: j.requiredSkills ?? "",
    educationReq: j.educationReq ?? "",
    experienceReq: j.experienceReq ?? 0,
    workingHours: j.workingHours ?? "",
    employmentType: j.employmentType ?? "",
    duration: j.duration ?? "",
    paymentFrequency: j.paymentFrequency ?? "",
    salaryMin: j.salaryMin ?? 0,
    salaryMax: j.salaryMax ?? 0,
    deadline: j.deadline ? j.deadline.toISOString().slice(0, 10) : "",
    description: j.description ?? "",
    status: j.status,
  };
}

// ---- System management extras (interface 14) ----

export async function getBackups() {
  const rows = await prisma.systemBackup.findMany({
    orderBy: { name: "desc" },
    take: 30,
  });
  return rows.map((b) => ({
    name: b.name,
    sizeKb: Math.round(b.sizeBytes / 1024),
    date: b.createdAt.toLocaleString(),
  }));
}

export async function getBranding() {
  const row = await prisma.setting.findUnique({ where: { key: "branding" } });
  const v = row?.value as { platformName?: string; tagline?: string } | undefined;
  return {
    platformName: v?.platformName ?? "DELALA–Axum",
    tagline: v?.tagline ?? "",
  };
}

export async function getSecurityStats() {
  const [phoneVerified, locked, failedLogins, otpEnabled] = await Promise.all([
    prisma.user.count({ where: { phoneVerified: true } }),
    prisma.user.count({ where: { lockedUntil: { gt: new Date() } } }),
    prisma.user.count({ where: { failedLoginAttempts: { gt: 0 } } }),
    prisma.user.count({ where: { otpCode: { not: null } } }),
  ]);
  return { phoneVerified, locked, failedLogins, pendingOtps: otpEnabled };
}

export async function getJobAlerts(userId: string) {
  return prisma.jobAlert.findMany({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getFavoriteJobIds(userId?: string) {
  if (!userId) return new Set<string>();
  const favs = await prisma.favoriteJob.findMany({
    where: { userId },
    select: { jobId: true },
  });
  return new Set(favs.map((f) => f.jobId));
}

export async function getFavoriteJobs(userId: string) {
  const favs = await prisma.favoriteJob.findMany({
    where: { userId, job: { status: "OPEN" } },
    include: { job: { include: jobInclude } },
    orderBy: { createdAt: "desc" },
  });
  return favs.map((f) => ({
    ...f.job,
    displayEmployer: employerName(f.job.employer),
    displaySalary: formatSalary(f.job.salaryMin, f.job.salaryMax),
    displayDate: formatDate(f.job.createdAt),
  }));
}

export async function getEmployerRatingMap(ids: (string | null | undefined)[]) {
  const uniq = [...new Set(ids.filter((x): x is string => Boolean(x)))];
  const map: Record<string, { avg: number; count: number }> = {};
  if (uniq.length === 0) return map;
  const rows = await prisma.review.groupBy({
    by: ["revieweeId"],
    where: { revieweeId: { in: uniq } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  for (const r of rows) {
    map[r.revieweeId] = {
      avg: Math.round((r._avg.rating ?? 0) * 10) / 10,
      count: r._count._all,
    };
  }
  return map;
}

export async function getEmployerMonthlyApplications(employerId: string) {
  const apps = await prisma.application.findMany({
    where: { job: { employerId } },
    select: { appliedOn: true },
  });
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return {
      label: d.toLocaleString("en", { month: "short" }),
      key: d.getFullYear() + "-" + d.getMonth(),
      count: 0,
    };
  });
  for (const a of apps) {
    const key = a.appliedOn.getFullYear() + "-" + a.appliedOn.getMonth();
    const m = months.find((x) => x.key === key);
    if (m) m.count++;
  }
  return months.map(({ label, count }) => ({ label, count }));
}

export async function getBrokerLeaderboard() {
  const rows = await prisma.referral.groupBy({
    by: ["brokerId"],
    _count: { _all: true },
    _sum: { commission: true },
  });
  if (rows.length === 0) return [];
  const users = await prisma.user.findMany({
    where: { id: { in: rows.map((r) => r.brokerId) } },
    select: { id: true, fullName: true, brokerProfile: { select: { brokerCode: true } } },
  });
  const map = new Map(users.map((u) => [u.id, u]));
  return rows
    .map((r) => ({
      id: r.brokerId,
      name: map.get(r.brokerId)?.fullName ?? "-",
      refCode: map.get(r.brokerId)?.brokerProfile?.brokerCode ?? "-",
      referrals: r._count._all,
      commission: r._sum.commission ?? 0,
    }))
    .sort((a, b) => b.commission - a.commission || b.referrals - a.referrals)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

export async function getBrokerPayoutRequests(brokerId: string) {
  const reqs = await prisma.payoutRequest.findMany({
    where: { brokerId },
    orderBy: { requestedAt: "desc" },
    take: 20,
  });
  return reqs.map((r) => ({
    id: r.id,
    amount: r.amount,
    method: r.method,
    account: r.account,
    status: r.status,
    note: r.note,
    processNote: r.processNote,
    requestedAt: formatDate(r.requestedAt),
    processedAt: r.processedAt ? formatDate(r.processedAt) : null,
  }));
}

export async function getPendingPayoutRequests() {
  const reqs = await prisma.payoutRequest.findMany({
    where: { status: "REQUESTED" },
    include: { broker: { select: { fullName: true, phone: true } } },
    orderBy: { requestedAt: "asc" },
  });
  return reqs.map((r) => ({
    id: r.id,
    broker: r.broker.fullName,
    phone: r.broker.phone,
    amount: r.amount,
    method: r.method,
    account: r.account,
    note: r.note,
    requestedAt: formatDate(r.requestedAt),
  }));
}
