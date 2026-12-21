"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import type { Lang } from "@/lib/i18n";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { saveUpload } from "@/lib/uploads";
import { sendSms } from "@/lib/sms";
import { chapaInitialize, chapaTransfer } from "@/lib/chapa";
import { createSession, destroySession, getSessionUser } from "@/lib/auth";
import { videoRoomFor } from "@/lib/video";
import { revalidatePath } from "next/cache";

export async function setLanguage(lang: Lang) {
  const store = await cookies();
  store.set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365 });
}

export type ActionResult = { ok: boolean; error?: string };

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function workerProfileData(fd: FormData, photoUrl?: string | null) {
  const exp = str(fd, "experience");
  const sal = str(fd, "expectedSalary");
  const dob = str(fd, "dob");
  const availDate = str(fd, "availabilityDate");
  return {
    occupation: str(fd, "occupation") || null,
    skills: str(fd, "skills") || null,
    location: str(fd, "location") || null,
    experience: exp ? parseInt(exp, 10) : null,
    idNumber: str(fd, "idNumber") || null,
    idType: str(fd, "idType") || null,
    dob: dob ? new Date(dob) : null,
    gender: str(fd, "gender") || null,
    altPhone: str(fd, "altPhone") || null,
    address: str(fd, "address") || null,
    kebele: str(fd, "kebele") || null,
    education: str(fd, "education") || null,
    expectedSalary: sal ? parseInt(sal, 10) : null,
    jobType: str(fd, "jobType") || null,
    availability: str(fd, "availability") || null,
    availabilityDate: availDate ? new Date(availDate) : null,
    workHistory: str(fd, "workHistory") || null,
    ...(photoUrl ? { photoUrl } : {}),
  };
}

async function nextVerificationRef(): Promise<string> {
  const count = await prisma.verification.count();
  return `VER-${String(count + 1).padStart(3, "0")}`;
}

export async function registerWorker(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const phone = str(fd, "phone");
  const password = str(fd, "password");
  const fullName = str(fd, "fullName");
  if (!phone || !password || !fullName) {
    return { ok: false, error: "Phone, password and full name are required" };
  }

  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return { ok: false, error: "Phone number already registered" };

  const idNumber = str(fd, "idNumber");
  if (idNumber) {
    const dup = await prisma.workerProfile.findFirst({
      where: { idNumber, NOT: { user: { phone } } },
    });
    if (dup) return { ok: false, error: "This ID number is already registered to another worker" };
  }

  const vRef = await nextVerificationRef();
  const user = await prisma.user.create({
    data: {
      phone,
      email: str(fd, "email") || null,
      passwordHash: await bcrypt.hash(password, 10),
      fullName,
      role: "WORKER",
      workerProfile: {
        create: {
          ...workerProfileData(fd, await saveUpload(fd.get("photo"))),
          cvUrl: await saveUpload(fd.get("cv")),
        },
      },
      verification: { create: { role: "WORKER", refNumber: vRef } },
    },
  });

  await createSession(user.id);
  redirect("/worker");
}

export async function registerEmployer(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const phone = str(fd, "phone");
  const password = str(fd, "password");
  const companyName = str(fd, "companyName");
  if (!phone || !password || !companyName) {
    return { ok: false, error: "Phone, password and company name are required" };
  }

  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return { ok: false, error: "Phone number already registered" };

  const contactName = str(fd, "fullName") || companyName;
  const tin = str(fd, "tin");
  if (tin) {
    const dup = await prisma.employerProfile.findFirst({ where: { tin } });
    if (dup) return { ok: false, error: "This TIN is already registered to another employer" };
  }
  const vRef = await nextVerificationRef();
  const user = await prisma.user.create({
    data: {
      phone,
      email: str(fd, "email") || null,
      passwordHash: await bcrypt.hash(password, 10),
      fullName: contactName,
      role: "EMPLOYER",
      employerProfile: {
        create: {
          companyName,
          businessType: str(fd, "businessType") || null,
          tin: tin || null,
          address: str(fd, "address") || null,
          contactPerson: str(fd, "contactPerson") || contactName,
          employeeCount: str(fd, "employeeCount") ? parseInt(str(fd, "employeeCount"), 10) : null,
        },
      },
      verification: { create: { role: "EMPLOYER", refNumber: vRef } },
    },
  });

  await createSession(user.id);
  redirect("/employer");
}

export async function loginUser(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const identifier = str(fd, "phone").trim();
  const password = str(fd, "password");
  if (!identifier || !password) return { ok: false, error: "Phone/email and password required" };

  const user = identifier.includes("@")
    ? await prisma.user.findFirst({
        where: { email: { equals: identifier, mode: "insensitive" } },
      })
    : await prisma.user.findUnique({ where: { phone: identifier } });

  // Account lockout after 5 failed attempts (15 min)
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    return { ok: false, error: "Account temporarily locked due to failed logins. Try again later." };
  }

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    if (user) {
      const attempts = user.failedLoginAttempts + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          ...(attempts >= 5
            ? { lockedUntil: new Date(Date.now() + 15 * 60 * 1000), failedLoginAttempts: 0 }
            : {}),
        },
      });
      await audit(user.id, "auth.login_failed", "User", user.id, `attempt ${attempts}`);
    }
    return { ok: false, error: "Invalid phone/email or password" };
  }
  if (!user.isActive) {
    return { ok: false, error: "This account has been deactivated. Contact the administrator." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date(), failedLoginAttempts: 0, lockedUntil: null },
  });
  await createSession(user.id);

  switch (user.role) {
    case "WORKER":
      redirect("/worker");
    case "EMPLOYER":
      redirect("/employer");
    case "BROKER":
      redirect("/broker");
    case "SUPPORT_STAFF":
      redirect("/support");
    default:
      redirect("/verification");
  }
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function postJob(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  if (!["EMPLOYER", "OFFICER", "BROKER"].includes(user.role)) {
    return { ok: false, error: "Only employers, brokers and officers can post jobs" };
  }

  const title = str(fd, "title");
  const profession = str(fd, "profession");
  if (!title || !profession) {
    return { ok: false, error: "Job title and profession are required" };
  }

  const num = (k: string) => {
    const v = str(fd, k);
    return v ? parseInt(v, 10) : null;
  };
  const deadline = str(fd, "deadline");
  const isDraft = str(fd, "publish") === "draft";
  const jobCount = await prisma.job.count();
  const jobNumber = `JOB-${String(jobCount + 1).padStart(3, "0")}`;
  const employerId =
    user.role === "EMPLOYER"
      ? user.id
      : str(fd, "employerId") || null;
  if (user.role !== "EMPLOYER" && !employerId) {
    return { ok: false, error: "Select the employer this job belongs to" };
  }

  const job = await prisma.job.create({
    data: {
      jobNumber,
      title,
      profession,
      category: profession,
      department: str(fd, "department") || null,
      location: str(fd, "location") || "Axum",
      requiredWorkers: num("requiredWorkers"),
      requiredSkills: str(fd, "requiredSkills") || null,
      educationReq: str(fd, "educationReq") || null,
      experienceReq: num("experienceReq"),
      workingHours: str(fd, "workingHours") || null,
      employmentType: str(fd, "employmentType") || null,
      duration: str(fd, "duration") || null,
      paymentFrequency: str(fd, "paymentFrequency") || null,
      salaryMin: num("salaryMin"),
      salaryMax: num("salaryMax"),
      deadline: deadline ? new Date(deadline) : null,
      description: str(fd, "description") || null,
      employerId,
      status: isDraft ? "DRAFT" : "OPEN",
    },
  });

  if (!isDraft) {
    const matches = await prisma.workerProfile.findMany({
      where: {
        verified: true,
        OR: [
          { occupation: { contains: profession } },
          { jobType: { contains: profession } },
          { skills: { contains: profession } },
        ],
      },
      select: { userId: true },
      take: 50,
    });
    for (const m of matches) {
      await notify(m.userId, `New ${profession} job posted: ${title} in ${job.location ?? "Axum"}`, "/worker/jobs");
    }

    // Job alerts — notify workers whose saved keywords/location match
    const alerts = await prisma.jobAlert.findMany({
      where: { active: true, userId: { not: user.id } },
      select: { userId: true, keywords: true, location: true },
    });
    const hay = `${title} ${profession} ${job.requiredSkills ?? ""} ${job.location ?? ""}`.toLowerCase();
    for (const a of alerts) {
      const kws = a.keywords.toLowerCase().split(/[\s,]+/).filter(Boolean);
      const kwHit = kws.some((k) => hay.includes(k)) || hay.includes(a.keywords.toLowerCase());
      const loc = (job.location ?? "").toLowerCase();
      const locOk =
        !a.location ||
        !loc ||
        loc.includes(a.location.toLowerCase()) ||
        a.location.toLowerCase().includes(loc);
      if (kwHit && locOk) {
        await notify(a.userId, `🔔 Job alert match: ${title} in ${job.location ?? "Axum"}`, "/worker/jobs");
      }
    }
  }

  await audit(user.id, isDraft ? "job.draft_created" : "job.published", "Job", job.id, `${jobNumber} ${title}`);

  revalidatePath("/worker");
  revalidatePath("/worker/jobs");
  revalidatePath("/employer");
  revalidatePath("/recruitment");
  redirect(user.role === "OFFICER" ? "/recruitment" : "/employer");
}

export async function applyToJob(jobId: string) {
  const user = await getSessionUser();
  if (!user || user.role !== "WORKER") return;

  const existing = await prisma.application.findFirst({
    where: { jobId, workerId: user.id },
  });
  if (existing) return;

  await prisma.application.create({
    data: { jobId, workerId: user.id, status: "APPLIED" },
  });

  const wp = await prisma.workerProfile.findUnique({ where: { userId: user.id }, select: { status: true } });
  if (wp && !["EMPLOYED", "SUSPENDED", "APPLIED", "INTERVIEWING"].includes(wp.status)) {
    await prisma.workerProfile.update({ where: { userId: user.id }, data: { status: "APPLIED" } });
  }

  revalidatePath("/worker");
  revalidatePath("/worker/jobs");
  revalidatePath("/worker/applications");
}

export async function reviewVerification(verificationId: string, fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return;

  const decision = str(fd, "decision");
  const note = str(fd, "note") || null;
  if (!["APPROVED", "REJECTED", "REQUEST_DOCS"].includes(decision)) return;

  const verification = await prisma.verification.findUnique({
    where: { id: verificationId },
    include: { user: { select: { id: true, role: true } } },
  });
  if (!verification || !["PENDING", "UNDER_REVIEW"].includes(verification.status)) return;

  if (decision === "REQUEST_DOCS") {
    await prisma.verification.update({
      where: { id: verificationId },
      data: { status: "UNDER_REVIEW", reviewNote: note ?? "Additional documents requested" },
    });
    await audit(user.id, "verification.docs_requested", "Verification", verificationId, verification.refNumber ?? verificationId);
    await notify(
      verification.userId,
      `Additional documents requested for your ${verification.role.toLowerCase()} verification${note ? `: ${note}` : ""}`,
      "/settings"
    );
    revalidatePath("/verification/pending");
    revalidatePath("/verification");
    return;
  }

  await prisma.verification.update({
    where: { id: verificationId },
    data: {
      status: decision as "APPROVED" | "REJECTED",
      reviewNote: note,
      reviewedBy: user.id,
      reviewedAt: new Date(),
    },
  });

  if (decision === "APPROVED") {
    if (verification.role === "WORKER") {
      await prisma.workerProfile.updateMany({
        where: { userId: verification.userId },
        data: { verified: true, status: "VERIFIED" },
      });
    } else if (verification.role === "EMPLOYER") {
      await prisma.employerProfile.updateMany({
        where: { userId: verification.userId },
        data: { verified: true },
      });
    }
  }

  await audit(user.id, `verification.${decision.toLowerCase()}`, "Verification", verificationId, `${verification.role} ${verification.userId}`);

  await notify(
    verification.userId,
    decision === "APPROVED"
      ? `Your ${verification.role.toLowerCase()} verification was approved${note ? `: ${note}` : ""}`
      : `Your ${verification.role.toLowerCase()} verification was rejected${note ? ` — reason: ${note}` : ""}`,
    "/verification"
  );

  revalidatePath("/verification");
  revalidatePath("/verification/pending");
}

export async function createReferral(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  if (user.role !== "BROKER") return { ok: false, error: "Only brokers can create referrals" };

  const jobId = str(fd, "jobId");
  const workerId = str(fd, "workerId") || null;
  const workerName = str(fd, "workerName");
  if (!jobId || (!workerId && !workerName)) {
    return { ok: false, error: "Job and worker are required" };
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { employer: { include: { employerProfile: true } } },
  });
  if (!job) return { ok: false, error: "Job not found" };

  // Prevent duplicate placement claims for the same worker + job
  const dup = await prisma.referral.findFirst({
    where: {
      jobId,
      OR: [
        ...(workerId ? [{ workerId }] : []),
        ...(workerName ? [{ workerName }] : []),
      ],
    },
  });
  if (dup) {
    return { ok: false, error: "This worker is already referred for this job" };
  }

  let resolvedWorkerName = workerName;
  if (workerId) {
    const w = await prisma.user.findUnique({ where: { id: workerId }, select: { fullName: true } });
    if (w) resolvedWorkerName = w.fullName;
  }

  const refCount = await prisma.referral.count();
  const commission = parseFloat(str(fd, "commission")) || 0;
  const employerName =
    job.employer?.employerProfile?.companyName ?? job.employer?.fullName ?? null;

  await prisma.referral.create({
    data: {
      refCode: `REF-${String(refCount + 1).padStart(3, "0")}`,
      brokerId: user.id,
      workerId,
      jobId,
      workerName: resolvedWorkerName,
      employerName,
      commission,
      status: "PENDING",
      placementStatus: "REFERRED",
    },
  });

  revalidatePath("/broker");
  revalidatePath("/broker/referrals");
  redirect("/broker/referrals");
}

async function nextPaymentCode(): Promise<string> {
  const count = await prisma.payment.count();
  return `PAY-${String(count + 1).padStart(4, "0")}`;
}

export async function markReferralPaid(referralId: string, fd?: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return;

  const referral = await prisma.referral.findUnique({
    where: { id: referralId },
    include: {
      job: { include: { employer: { include: { employerProfile: true } } } },
    },
  });
  if (!referral || referral.status === "PAID") return;

  const paymentCode = await nextPaymentCode();
  const method = fd ? str(fd, "paymentMethod") || null : null;
  const txnRef = fd ? str(fd, "txnRef") || null : null;
  const payerName = fd ? str(fd, "payerName") || null : null;
  const evidenceUrl = fd ? await saveUpload(fd.get("evidence")) : null;
  const partial = fd ? parseFloat(str(fd, "amount")) : NaN;
  const payAmount = Number.isFinite(partial) && partial > 0 ? partial : referral.commission;
  const fullPaid = payAmount >= referral.commission;

  await prisma.$transaction([
    prisma.referral.update({
      where: { id: referralId },
      data: { status: fullPaid ? "PAID" : "PARTIAL" },
    }),
    prisma.payment.create({
      data: {
        paymentCode,
        userId: referral.brokerId,
        referralId: referral.id,
        workerId: referral.workerId,
        jobId: referral.jobId,
        employerId: referral.job?.employerId ?? null,
        amount: payAmount,
        currency: "ETB",
        description: `Commission — ${referral.workerName ?? "worker"} / ${referral.job?.title ?? "placement"}`,
        kind: "COMMISSION",
        paymentMethod: method,
        txnRef,
        payerName,
        evidenceUrl,
        status: "PAID",
        paidAt: new Date(),
      },
    }),
  ]);

  await audit(user.id, "referral.mark_paid", "Referral", referralId, `${referral.workerName ?? ""} ${payAmount} ETB`);

  await notify(
    referral.brokerId,
    `Commission payment of ${payAmount} ETB confirmed for ${referral.workerName ?? "your referral"}`,
    "/broker/earnings"
  );

  revalidatePath("/commissions");
  revalidatePath("/broker");
  revalidatePath("/broker/referrals");
  revalidatePath("/broker/earnings");
}

// ---- Broker payouts (manual disbursement tracking) ----

export async function markPaymentPayout(paymentId: string, fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return;

  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status !== "PAID") return;

  const undo = str(fd, "op") === "undo" || payment.payoutStatus === "PAID_OUT";
  await prisma.payment.update({
    where: { id: paymentId },
    data: undo
      ? { payoutStatus: "UNPAID", payoutAt: null, payoutMethod: null, payoutNote: null }
      : {
          payoutStatus: "PAID_OUT",
          payoutAt: new Date(),
          payoutMethod: str(fd, "payoutMethod") || null,
          payoutNote: str(fd, "payoutNote") || null,
        },
  });

  await audit(
    user.id,
    undo ? "payment.payout_undone" : "payment.payout_marked",
    "Payment",
    paymentId,
    `${payment.paymentCode ?? ""} ${payment.amount} ETB`
  );

  if (payment.userId) {
    await notify(
      payment.userId,
      undo
        ? `Payout reversed for ${payment.paymentCode ?? "a payment"} — funds returned to balance`
        : `Payout sent for ${payment.paymentCode ?? "a payment"} — ${payment.amount} ETB via ${str(fd, "payoutMethod") || "manual transfer"}`,
      "/broker/earnings"
    );
  }

  revalidatePath("/commissions");
  revalidatePath("/broker/earnings");
  revalidatePath("/broker/payments");
}

// ---- Broker payout requests (withdrawals) ----

export async function savePayoutDetails(fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "BROKER") return;
  const bp = await prisma.brokerProfile.findUnique({ where: { userId: user.id } });
  if (!bp) return;
  await prisma.brokerProfile.update({
    where: { id: bp.id },
    data: {
      payoutMethod: str(fd, "payoutMethod") || null,
      payoutPhone: str(fd, "payoutPhone") || null,
      payoutBank: str(fd, "payoutBank") || null,
      payoutAccount: str(fd, "payoutAccount") || null,
    },
  });
  revalidatePath("/broker/earnings");
}

export async function requestPayout(fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "BROKER") return;

  const payments = await prisma.payment.findMany({
    where: { userId: user.id, status: "PAID" },
    select: { amount: true, payoutStatus: true },
  });
  const balance = payments.reduce(
    (s, p) => s + (p.payoutStatus === "PAID_OUT" ? 0 : p.amount),
    0
  );
  const requested = parseFloat(str(fd, "amount"));
  const amount = Number.isFinite(requested) && requested > 0 ? requested : balance;
  if (amount <= 0) return;
  if (amount > balance + 0.001) return;

  const bp = await prisma.brokerProfile.findUnique({ where: { userId: user.id } });
  const pendingReq = await prisma.payoutRequest.count({
    where: { brokerId: user.id, status: "REQUESTED" },
  });
  if (pendingReq > 0) return;

  await prisma.payoutRequest.create({
    data: {
      brokerId: user.id,
      amount,
      method: bp?.payoutMethod ?? null,
      account:
        bp?.payoutMethod === "BANK"
          ? `${bp.payoutBank ?? ""} ${bp.payoutAccount ?? ""}`.trim() || null
          : bp?.payoutPhone ?? bp?.payoutAccount ?? null,
      note: str(fd, "note") || null,
    },
  });

  const officers = await prisma.user.findMany({
    where: { role: "OFFICER", isActive: true },
    select: { id: true },
    take: 20,
  });
  for (const o of officers) {
    await notify(o.id, `Payout request from ${user.fullName}: ETB ${amount.toLocaleString("en-US")}`, "/commissions");
  }

  await audit(user.id, "payout.requested", "PayoutRequest", undefined, `${amount} ETB`);
  revalidatePath("/broker/earnings");
  revalidatePath("/commissions");
}

export async function processPayoutRequest(requestId: string, fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return;

  const req = await prisma.payoutRequest.findUnique({
    where: { id: requestId },
    include: { broker: { select: { fullName: true } } },
  });
  if (!req || req.status !== "REQUESTED") return;

  const approve = str(fd, "op") !== "reject";
  const note = str(fd, "note") || null;

  // Auto-payout via Chapa Transfers — only when CHAPA_AUTO_PAYOUTS=true
  // and a live key is configured. On failure the request stays REQUESTED.
  const autoPayout = approve && process.env.CHAPA_AUTO_PAYOUTS === "true";
  let transferRef: string | null = null;
  if (autoPayout) {
    const bankCode =
      req.method === "BANK"
        ? process.env.CHAPA_BANK_CODE ?? ""
        : process.env.CHAPA_TELEBIRR_CODE ?? "telebirr";
    const tr = await chapaTransfer({
      accountName: req.broker.fullName,
      accountNumber: req.account ?? "",
      bankCode,
      amount: req.amount,
    });
    if (!tr.ok) {
      await prisma.payoutRequest.update({
        where: { id: requestId },
        data: { processNote: `Auto-transfer failed: ${tr.error}` },
      });
      await audit(user.id, "payout.transfer_failed", "PayoutRequest", requestId, tr.error ?? "");
      revalidatePath("/commissions");
      return;
    }
    transferRef = tr.reference ?? null;
  }

  if (approve) {
    // Mark oldest unpaid PAID commission payments as paid out (FIFO) up to amount
    let remaining = req.amount;
    const payments = await prisma.payment.findMany({
      where: {
        userId: req.brokerId,
        status: "PAID",
        payoutStatus: "UNPAID",
        kind: "COMMISSION",
      },
      orderBy: { paidAt: "asc" },
    });
    const ids: string[] = [];
    for (const p of payments) {
      if (remaining <= 0) break;
      ids.push(p.id);
      remaining -= p.amount;
    }
    if (ids.length > 0) {
      await prisma.payment.updateMany({
        where: { id: { in: ids } },
        data: {
          payoutStatus: "PAID_OUT",
          payoutAt: new Date(),
          payoutMethod: req.method,
          payoutNote: [
            note ?? `Payout request ${req.id.slice(-6)}`,
            transferRef ? `Chapa ref: ${transferRef}` : null,
          ].filter(Boolean).join(" — "),
        },
      });
    }
  }

  await prisma.payoutRequest.update({
    where: { id: requestId },
    data: {
      status: approve ? "PAID" : "REJECTED",
      processedAt: new Date(),
      processedById: user.id,
      processNote: [
        note,
        transferRef ? `Auto-paid via Chapa (ref ${transferRef})` : null,
      ].filter(Boolean).join(" — ") || null,
    },
  });

  await audit(
    user.id,
    approve ? "payout.approved" : "payout.rejected",
    "PayoutRequest",
    requestId,
    `${req.amount} ETB`
  );
  await notify(
    req.brokerId,
    approve
      ? transferRef
        ? `Your payout of ETB ${req.amount.toLocaleString("en-US")} was sent automatically via Chapa (ref ${transferRef})`
        : `Your payout of ETB ${req.amount.toLocaleString("en-US")} was approved — send the money via ${req.method ?? "your chosen method"}`
      : `Your payout request of ETB ${req.amount.toLocaleString("en-US")} was rejected${note ? `: ${note}` : ""}`,
    "/broker/earnings"
  );

  revalidatePath("/broker/earnings");
  revalidatePath("/commissions");
}

const PAYMENT_STATUSES = ["PENDING", "DUE", "PAID", "PARTIAL", "DISPUTED", "REFUNDED", "CANCELLED"];

// ---- Online payments via Chapa ----

export async function initiateChapaPayment(
  referralId: string
): Promise<{ ok: boolean; checkoutUrl?: string; error?: string }> {
  const user = await getSessionUser();
  if (!user || !["OFFICER", "EMPLOYER"].includes(user.role)) {
    return { ok: false, error: "Not allowed" };
  }
  const referral = await prisma.referral.findUnique({
    where: { id: referralId },
    include: { job: true, broker: true },
  });
  if (!referral) return { ok: false, error: "Referral not found" };
  if (user.role === "EMPLOYER" && referral.job?.employerId !== user.id) {
    return { ok: false, error: "Not your referral" };
  }
  if (referral.status === "PAID") return { ok: false, error: "Already paid" };

  const txRef = `DL-${referral.id.slice(-8)}-${Date.now().toString(36).toUpperCase()}`;
  const payer =
    user.role === "EMPLOYER"
      ? await prisma.employerProfile.findUnique({ where: { userId: user.id } })
      : null;
  const init = await chapaInitialize({
    amount: referral.commission,
    currency: "ETB",
    email: user.email ?? `${user.phone}@delala.local`,
    firstName: user.fullName,
    phone: user.phone,
    title: `Commission — ${referral.workerName ?? "placement"}`,
    description: `DELALA commission for ${referral.workerName ?? "worker"}`,
    txRef,
  });
  if (!init.ok || !init.checkoutUrl) return { ok: false, error: init.error ?? "Chapa init failed" };

  await prisma.payment.create({
    data: {
      paymentCode: await nextPaymentCode(),
      userId: referral.brokerId,
      referralId: referral.id,
      workerId: referral.workerId,
      jobId: referral.jobId,
      employerId: referral.job?.employerId ?? null,
      amount: referral.commission,
      currency: "ETB",
      description: `Commission — ${referral.workerName ?? "worker"} / ${referral.job?.title ?? "placement"}`,
      kind: "COMMISSION",
      paymentMethod: "CHAPA",
      txnRef: txRef,
      payerName: payer?.companyName ?? user.fullName,
      status: "PENDING",
    },
  });
  await audit(user.id, "payment.chapa_initiated", "Referral", referralId, txRef);
  return { ok: true, checkoutUrl: init.checkoutUrl };
}

export async function updatePaymentStatus(paymentId: string, fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return;
  const status = str(fd, "status").toUpperCase();
  if (!PAYMENT_STATUSES.includes(status)) return;
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return;
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status, ...(status === "PAID" && !payment.paidAt ? { paidAt: new Date() } : {}) },
  });
  await audit(user.id, `payment.${status.toLowerCase()}`, "Payment", paymentId, payment.paymentCode ?? payment.description ?? "");
  if (payment.userId) {
    await notify(payment.userId, `Payment ${payment.paymentCode ?? ""} status: ${status.toLowerCase()}`, "/commissions");
  }
  revalidatePath("/commissions");
}

export async function createAdjustment(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return { ok: false, error: "Not allowed" };
  const brokerId = str(fd, "brokerId");
  const amount = parseFloat(str(fd, "amount"));
  const kind = str(fd, "kind").toUpperCase();
  const description = str(fd, "description");
  if (!brokerId || !Number.isFinite(amount) || amount === 0 || !description) {
    return { ok: false, error: "Broker, amount and description are required" };
  }
  if (!["ADJUSTMENT", "REFUND"].includes(kind)) {
    return { ok: false, error: "Kind must be ADJUSTMENT or REFUND" };
  }
  const paymentCode = await nextPaymentCode();
  const payment = await prisma.payment.create({
    data: {
      paymentCode,
      userId: brokerId,
      amount: kind === "REFUND" ? -Math.abs(amount) : amount,
      currency: "ETB",
      description,
      kind,
      paymentMethod: str(fd, "paymentMethod") || null,
      txnRef: str(fd, "txnRef") || null,
      payerName: str(fd, "payerName") || null,
      status: "PAID",
      paidAt: new Date(),
    },
  });
  await audit(user.id, `payment.${kind.toLowerCase()}`, "Payment", payment.id, `${amount} ETB — ${description}`);
  await notify(brokerId, `${kind === "REFUND" ? "Refund" : "Adjustment"} recorded: ${description} (${amount} ETB)`, "/commissions");
  revalidatePath("/commissions");
  return { ok: true };
}

export async function signContract(contractId: string) {
  const user = await getSessionUser();
  if (!user) return;

  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      application: { select: { workerId: true } },
      job: { select: { employerId: true } },
    },
  });
  if (!contract) return;

  const isWorker = contract.application.workerId === user.id;
  const isEmployer = contract.job.employerId === user.id;
  if (!isWorker && !isEmployer) return;
  if (["SIGNED", "TERMINATED", "DISPUTED", "EXPIRED"].includes(contract.status)) return;

  const now = new Date();
  const workerSignedAt = isWorker ? now : contract.workerSignedAt;
  const employerSignedAt = isEmployer ? now : contract.employerSignedAt;
  const bothSigned = Boolean(workerSignedAt && employerSignedAt);

  await prisma.contract.update({
    where: { id: contractId },
    data: {
      workerSignedAt,
      employerSignedAt,
      signedAt: bothSigned ? now : contract.signedAt,
      status: bothSigned ? "SIGNED" : "PENDING_SIGNATURE",
    },
  });

  await audit(user.id, bothSigned ? "contract.signed" : "contract.partial_sign", "Contract", contractId);

  const otherPartyId = isWorker ? contract.job.employerId : contract.application.workerId;
  if (otherPartyId && otherPartyId !== user.id) {
    await notify(
      otherPartyId,
      bothSigned
        ? "Contract fully signed by both parties"
        : `${user.fullName} signed the contract — awaiting the other signature`,
      "/agreements"
    );
  }

  revalidatePath("/worker/contracts");
  revalidatePath("/employer/contracts");
  revalidatePath("/agreements");
  revalidatePath("/worker");
  revalidatePath("/employer");
}

export async function updateContractStatus(
  contractId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || (user.role !== "OFFICER" && user.role !== "BROKER" && user.role !== "EMPLOYER")) {
    return { ok: false, error: "Not allowed" };
  }
  const action = str(fd, "action");
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      job: { select: { employerId: true } },
      application: { select: { workerId: true } },
    },
  });
  if (!contract) return { ok: false, error: "Contract not found" };
  if (user.role === "EMPLOYER" && contract.job.employerId !== user.id) {
    return { ok: false, error: "Not your contract" };
  }

  if (action === "TERMINATE") {
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: "TERMINATED" },
    });
  } else if (action === "DISPUTE") {
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: "DISPUTED" },
    });
    await notify(
      contract.application.workerId,
      `A dispute was raised on your contract — the officer will review it`,
      "/complaints"
    );
  } else if (action === "RESOLVE") {
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: "SIGNED" },
    });
  } else if (action === "RENEW") {
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: "ISSUED", signedAt: null, workerSignedAt: null, employerSignedAt: null },
    });
  } else if (action === "ISSUE") {
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: "ISSUED" },
    });
  } else {
    return { ok: false, error: "Unknown action" };
  }

  await audit(user.id, `contract.${action.toLowerCase()}`, "Contract", contractId);

  revalidatePath("/agreements");
  revalidatePath("/worker/contracts");
  revalidatePath("/employer/contracts");
  return { ok: true };
}

export async function prepareContract(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || (user.role !== "OFFICER" && user.role !== "BROKER" && user.role !== "EMPLOYER")) {
    return { ok: false, error: "Not allowed" };
  }
  const applicationId = str(fd, "applicationId");
  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: { select: { employerId: true, title: true } } },
  });
  if (!app) return { ok: false, error: "Application not found" };
  if (user.role === "EMPLOYER" && app.job.employerId !== user.id) {
    return { ok: false, error: "Not your application" };
  }
  const existing = await prisma.contract.findUnique({ where: { applicationId } });
  if (existing) return { ok: false, error: "Contract already exists" };

  const contractCount = await prisma.contract.count();
  const contractNumber = `CTR-${String(contractCount + 1).padStart(3, "0")}`;
  const num = (k: string) => {
    const v = str(fd, k);
    return v ? parseInt(v, 10) : null;
  };
  const date = (k: string) => {
    const v = str(fd, k);
    return v ? new Date(v) : null;
  };

  // Link responsible broker + placement record when available
  const referral = await prisma.referral.findFirst({
    where: { jobId: app.jobId, workerId: app.workerId },
    select: { id: true, brokerId: true },
  });
  const brokerId = referral?.brokerId ?? str(fd, "brokerId") ?? null;

  await prisma.contract.create({
    data: {
      contractNumber,
      applicationId,
      jobId: app.jobId,
      brokerId: brokerId || null,
      placementId: referral?.id ?? null,
      status: "DRAFT",
      contractType: "FULL_TIME",
      jobType: str(fd, "jobType") || "FULL_TIME",
      salary: num("salary"),
      salaryType: str(fd, "salaryType") || "MONTHLY",
      duration: str(fd, "duration") || null,
      workingHours: str(fd, "workingHours") || null,
      startDate: date("startDate"),
      endDate: date("endDate"),
      probation: str(fd, "probation") || null,
      benefits: str(fd, "benefits") || null,
      leavePolicy: str(fd, "leavePolicy") || null,
      responsibilities: str(fd, "responsibilities") || null,
      employerDuties: str(fd, "employerDuties") || null,
      employeeDuties: str(fd, "employeeDuties") || null,
      terminationClause: str(fd, "terminationClause") || null,
      disputeClause: str(fd, "disputeClause") || null,
      brokerDuty: str(fd, "brokerDuty") || null,
    },
  });

  await audit(user.id, "contract.prepared", "Contract", applicationId, contractNumber);

  revalidatePath("/agreements");
  return { ok: true };
}

export async function addContractAmendment(
  contractId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || !["OFFICER", "BROKER", "EMPLOYER"].includes(user.role)) {
    return { ok: false as const, error: "Not allowed" };
  }
  const note = str(fd, "note");
  if (!note) return { ok: false as const, error: "Note required" };
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: { job: { select: { employerId: true } } },
  });
  if (!contract) return { ok: false as const, error: "Contract not found" };
  if (user.role === "EMPLOYER" && contract.job.employerId !== user.id) {
    return { ok: false as const, error: "Not your contract" };
  }
  await prisma.contractAmendment.create({
    data: { contractId, note, createdBy: user.id },
  });
  await audit(user.id, "contract.amended", "Contract", contractId, note.slice(0, 120));
  revalidatePath("/agreements");
  return { ok: true as const };
}

export async function uploadSignedContract(
  contractId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false as const, error: "Not logged in" };
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      application: { select: { workerId: true } },
      job: { select: { employerId: true } },
    },
  });
  if (!contract) return { ok: false as const, error: "Contract not found" };
  const allowed =
    contract.application.workerId === user.id ||
    contract.job.employerId === user.id ||
    user.role === "OFFICER" ||
    user.role === "BROKER";
  if (!allowed) return { ok: false as const, error: "Not allowed" };
  const url = await saveUpload(fd.get("signedDoc"));
  if (!url) return { ok: false as const, error: "Upload failed" };
  await prisma.contract.update({ where: { id: contractId }, data: { signedDocUrl: url } });
  await audit(user.id, "contract.signed_doc_uploaded", "Contract", contractId, url);
  revalidatePath("/agreements");
  revalidatePath("/worker/contracts");
  revalidatePath("/employer/contracts");
  return { ok: true as const };
}

export async function submitComplaint(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  const reason = str(fd, "reason");
  if (!reason) return { ok: false, error: "Reason is required" };

  const count = await prisma.complaint.count();
  await prisma.complaint.create({
    data: {
      caseId: `DL-${String(count + 1).padStart(3, "0")}`,
      userId: user.id,
      role: user.role,
      respondent: str(fd, "respondent") || null,
      jobId: str(fd, "jobId") || null,
      contractId: str(fd, "contractId") || null,
      category: str(fd, "category") || "OTHER",
      reason,
      details: str(fd, "details") || null,
      evidence: str(fd, "evidence") || null,
      evidenceUrl: await saveUpload(fd.get("evidenceFile")),
      priority: str(fd, "priority") || "NORMAL",
    },
  });

  revalidatePath("/complaints");
  return { ok: true };
}

export async function appealComplaint(
  complaintId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in" };
  const note = str(fd, "appealNote");
  if (!note) return { ok: false, error: "Appeal note required" };
  const c = await prisma.complaint.findUnique({ where: { id: complaintId } });
  if (!c || c.userId !== user.id) return { ok: false, error: "Not your complaint" };
  if (!["RESOLVED", "CLOSED", "REJECTED"].includes(c.status)) {
    return { ok: false, error: "Only closed cases can be appealed" };
  }
  await prisma.complaint.update({
    where: { id: complaintId },
    data: { status: "UNDER_REVIEW", appealedAt: new Date(), appealNote: note, resolution: null, closedAt: null },
  });
  await audit(user.id, "complaint.appealed", "Complaint", complaintId, c.caseId);
  revalidatePath("/complaints");
  return { ok: true };
}

export async function updateComplaint(
  complaintId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || (user.role !== "OFFICER" && user.role !== "BROKER")) {
    return { ok: false, error: "Not allowed" };
  }
  const status = str(fd, "status");
  const priority = str(fd, "priority");
  const resolution = str(fd, "resolution");
  const investigation = str(fd, "investigation");
  const assignedToId = str(fd, "assignedToId") || null;
  const allowed = [
    "OPEN", "UNDER_REVIEW", "WAITING_INFO", "ESCALATED",
    "RESOLVED", "CLOSED", "REJECTED", "REFERRED",
  ];
  if (status && !allowed.includes(status)) return { ok: false, error: "Bad status" };

  const updated = await prisma.complaint.update({
    where: { id: complaintId },
    data: {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(resolution ? { resolution } : {}),
      ...(investigation ? { investigation } : {}),
      ...(assignedToId !== null ? { assignedToId } : {}),
      ...(status === "CLOSED" || status === "RESOLVED" || status === "REJECTED"
        ? { closedAt: new Date() }
        : {}),
    },
  });
  if (assignedToId && assignedToId !== user.id) {
    await notify(assignedToId, `Complaint ${updated.caseId} assigned to you`, "/complaints");
  }
  if (status) {
    await audit(user.id, `complaint.${status.toLowerCase()}`, "Complaint", complaintId, updated.caseId);
    await notify(
      updated.userId,
      `Complaint ${updated.caseId} status: ${status.replace("_", " ")}`,
      "/complaints"
    );
  }

  revalidatePath("/complaints");
  return { ok: true };
}

const ALLOWED_STATUSES = [
  "APPLIED",
  "ACTIVE",
  "INTERVIEW",
  "PENDING",
  "SHORTLISTED",
  "HIRED",
  "REJECTED",
] as const;

export async function updateApplicationStatus(appId: string, fd: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "EMPLOYER") return;

  const status = str(fd, "status").toUpperCase();
  if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) return;

  const app = await prisma.application.findUnique({
    where: { id: appId },
    include: { job: { select: { employerId: true } } },
  });
  if (!app || app.job.employerId !== user.id) return;

  const reason = str(fd, "reason") || null;
  await prisma.application.update({
    where: { id: appId },
    data: {
      status: status as (typeof ALLOWED_STATUSES)[number],
      ...(status === "REJECTED" ? { rejectionReason: reason } : {}),
    },
  });

  const statusMap: Record<string, string> = {
    INTERVIEW: "INTERVIEWING",
    HIRED: "EMPLOYED",
    REJECTED: "AVAILABLE",
  };
  const newWorkerStatus = statusMap[status];
  if (newWorkerStatus) {
    const wp = await prisma.workerProfile.findUnique({ where: { userId: app.workerId }, select: { status: true } });
    if (wp && wp.status !== "SUSPENDED" && wp.status !== "EMPLOYED") {
      await prisma.workerProfile.update({ where: { userId: app.workerId }, data: { status: newWorkerStatus } });
    }
  }

  await audit(user.id, `application.${status.toLowerCase()}`, "Application", appId);

  await notify(
    app.workerId,
    `Your application status changed to ${status.toLowerCase()}${status === "REJECTED" && reason ? ` — reason: ${reason}` : ""}`,
    "/worker/applications"
  );

  if (status === "HIRED") {
    const full = await prisma.application.findUnique({
      where: { id: appId },
      include: {
        job: { include: { employer: { include: { employerProfile: true } } } },
        worker: { include: { workerProfile: true } },
      },
    });
    if (full) {
      const company =
        full.job.employer?.employerProfile?.companyName ??
        full.job.employer?.fullName ??
        "the employer";
      const terms = `Employment contract: ${full.worker.fullName} is hired as ${full.job.title} by ${company} in ${full.job.location ?? "Axum"}. Salary: ${full.job.salaryMin ?? ""}${full.job.salaryMax ? ` - ${full.job.salaryMax}` : ""} ETB. Start date: ${full.startDate ? full.startDate.toDateString() : "to be confirmed"}.`;
      await prisma.contract.upsert({
        where: { applicationId: appId },
        update: {},
        create: {
          applicationId: appId,
          jobId: full.jobId,
          terms,
          status: "ISSUED",
        },
      });
    }
  }

  revalidatePath("/employer");
  revalidatePath("/employer/applicants");
  revalidatePath("/employer/contracts");
  revalidatePath("/worker");
  revalidatePath("/worker/applications");
  revalidatePath("/worker/contracts");
}

export async function updateWorkerProfile(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "WORKER") {
    return { ok: false, error: "Please log in as a worker" };
  }
  const photoUrl = await saveUpload(fd.get("photo"));
  const cvUrl = await saveUpload(fd.get("cv"));
  const data = workerProfileData(fd, photoUrl);

  await prisma.workerProfile.upsert({
    where: { userId: user.id },
    update: { ...data, ...(cvUrl ? { cvUrl } : {}) },
    create: { userId: user.id, ...data, ...(cvUrl ? { cvUrl } : {}) },
  });

  await audit(user.id, "worker.profile_updated", "WorkerProfile", user.id);

  revalidatePath("/worker/profile");
  revalidatePath("/matching");
  return { ok: true };
}

// ---- Messaging, notifications & support (interface 11) ----

async function notify(userId: string, text: string, link?: string) {
  await prisma.notification.create({ data: { userId, text, link: link ?? null } });
}

async function audit(actorId: string | undefined, action: string, entity?: string, entityId?: string, detail?: string) {
  await prisma.auditLog.create({
    data: { actorId: actorId ?? null, action, entity: entity ?? null, entityId: entityId ?? null, detail: detail ?? null },
  });
}

export async function sendMessage(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  const recipientId = str(fd, "recipientId");
  const body = str(fd, "body");
  const attachment = fd.get("attachment");
  const hasAttachment = attachment instanceof File && attachment.size > 0;
  if (!recipientId || (!body && !hasAttachment)) return { ok: false, error: "Recipient and message required" };
  if (recipientId === user.id) return { ok: false, error: "Cannot message yourself" };

  const recipient = await prisma.user.findUnique({ where: { id: recipientId } });
  if (!recipient) return { ok: false, error: "Recipient not found" };

  // Block check — either direction blocks sending
  const blocked = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: user.id, blockedId: recipientId },
        { blockerId: recipientId, blockedId: user.id },
      ],
    },
  });
  if (blocked) return { ok: false, error: "Cannot message this user" };

  await prisma.message.create({
    data: {
      senderId: user.id,
      recipientId,
      body,
      attachmentUrl: await saveUpload(attachment),
      deliveredAt: new Date(),
    },
  });
  await notify(
    recipientId,
    `New message from ${user.fullName}`,
    "/messages"
  );
  await audit(user.id, "message.sent", "Message", recipientId, body.slice(0, 80));
  revalidatePath("/messages");
  return { ok: true };
}

export async function startVideoCall(otherUserId: string, audioOnly = false) {
  const user = await getSessionUser();
  if (!user || otherUserId === user.id) return { ok: false as const };

  const recipient = await prisma.user.findUnique({ where: { id: otherUserId } });
  if (!recipient) return { ok: false as const };

  const blocked = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: user.id, blockedId: otherUserId },
        { blockerId: otherUserId, blockedId: user.id },
      ],
    },
  });
  if (blocked) return { ok: false as const };

  const room = videoRoomFor(user.id, otherUserId);
  await prisma.message.create({
    data: {
      senderId: user.id,
      recipientId: otherUserId,
      body: `VCALL:${room}${audioOnly ? "?audio=1" : ""}`,
      deliveredAt: new Date(),
    },
  });
  await notify(
    otherUserId,
    `${user.fullName} started a video call — tap to join`,
    `/video/${room}`
  );
  revalidatePath("/messages");
  revalidatePath("/notifications");
  return { ok: true as const, room };
}

export async function blockUser(blockedId: string) {
  const user = await getSessionUser();
  if (!user || blockedId === user.id) return;
  await prisma.userBlock.upsert({
    where: { blockerId_blockedId: { blockerId: user.id, blockedId } },
    create: { blockerId: user.id, blockedId },
    update: {},
  });
  await audit(user.id, "user.blocked", "User", blockedId);
  revalidatePath("/messages");
}

export async function unblockUser(blockedId: string) {
  const user = await getSessionUser();
  if (!user) return;
  await prisma.userBlock.deleteMany({ where: { blockerId: user.id, blockedId } });
  revalidatePath("/messages");
}

export async function reportMessage(messageId: string) {
  const user = await getSessionUser();
  if (!user) return;
  await prisma.message.updateMany({
    where: { id: messageId, reported: false },
    data: { reported: true },
  });
  await audit(user.id, "message.reported", "Message", messageId);
  await notify(
    (await prisma.user.findFirst({ where: { role: "OFFICER" }, select: { id: true } }))?.id ?? "",
    "A message was reported for abuse — please review",
    "/admin"
  );
  revalidatePath("/messages");
}

export async function searchMessages(
  userId: string,
  query: string
) {
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { recipientId: userId }],
      body: { contains: query },
    },
    include: {
      sender: { select: { fullName: true } },
      recipient: { select: { fullName: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return messages.map((m) => ({
    id: m.id,
    from: m.senderId === userId ? "You" : m.sender.fullName,
    to: m.recipientId === userId ? "You" : m.recipient.fullName,
    body: m.body.slice(0, 120),
    date: m.createdAt.toISOString().slice(0, 16).replace("T", " "),
    reported: m.reported,
  }));
}

export async function createTicket(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  const subject = str(fd, "subject");
  if (!subject) return { ok: false, error: "Subject is required" };

  const count = await prisma.supportTicket.count();
  const ticket = await prisma.supportTicket.create({
    data: {
      ticketCode: `TKT-${String(count + 1).padStart(3, "0")}`,
      userId: user.id,
      subject,
      category: str(fd, "category") || "GENERAL",
      priority: str(fd, "priority") || "NORMAL",
    },
  });
  await audit(user.id, "ticket.created", "SupportTicket", ticket.id, ticket.ticketCode ?? subject);
  revalidatePath("/support");
  return { ok: true };
}

export async function updateTicket(
  ticketId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (
    !user ||
    !["OFFICER", "BROKER", "SUPPORT_STAFF"].includes(user.role)
  ) {
    return { ok: false, error: "Not allowed" };
  }
  const status = str(fd, "status");
  const allowed = ["OPEN", "IN_PROGRESS", "WAITING_USER", "RESOLVED", "CLOSED"];
  if (status && !allowed.includes(status)) return { ok: false, error: "Bad status" };
  const priority = str(fd, "priority");
  const assignedToId = str(fd, "assignedToId") || null;
  const response = str(fd, "response");

  const ticket = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(assignedToId !== null ? { assignedToId } : {}),
      ...(response ? { response } : {}),
      ...(status === "RESOLVED" || status === "CLOSED" ? { resolvedAt: new Date() } : {}),
    },
  });
  if (assignedToId && assignedToId !== user.id) {
    await notify(assignedToId, `Support ticket ${ticket.ticketCode ?? ticket.subject} assigned to you`, "/support");
  }
  if (status && status !== "OPEN") {
    await notify(ticket.userId, `Your support ticket "${ticket.subject}" is now ${status.replace("_", " ")}`, "/support");
  }
  revalidatePath("/support");
  return { ok: true };
}

export async function submitFeedback(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  const rating = parseInt(str(fd, "rating"), 10);
  if (!rating || rating < 1 || rating > 5) return { ok: false, error: "Rating 1-5 required" };

  await prisma.feedback.create({
    data: { userId: user.id, rating, comment: str(fd, "comment") || null },
  });
  revalidatePath("/support");
  return { ok: true };
}

export async function markAllNotificationsRead() {
  const user = await getSessionUser();
  if (!user) return;
  await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });
  revalidatePath("/notifications");
}

export async function uploadVerificationDocument(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || user.role === "OFFICER") {
    return { ok: false, error: "Please log in first" };
  }
  const url = await saveUpload(fd.get("document"));
  if (!url) return { ok: false, error: "Please choose a valid file (image or PDF, max 5MB)" };

  const existing = await prisma.verification.findUnique({ where: { userId: user.id } });
  let docs: string[] = [];
  if (existing?.documents) {
    try {
      const parsed = JSON.parse(existing.documents);
      if (Array.isArray(parsed)) docs = parsed;
    } catch {
      docs = existing.documents.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  docs.push(url);

  await prisma.verification.upsert({
    where: { userId: user.id },
    update: { documents: JSON.stringify(docs) },
    create: { userId: user.id, role: user.role as "WORKER" | "EMPLOYER" | "BROKER", documents: JSON.stringify(docs), refNumber: existing?.refNumber ?? (await nextVerificationRef()) },
  });

  await audit(user.id, "verification.document_uploaded", "Verification", user.id, url);
  revalidatePath("/settings");
  revalidatePath("/verification");
  return { ok: true };
}

// ---- Employer job & profile management (interface 3) ----

function jobFormData(fd: FormData) {
  const num = (k: string) => {
    const v = str(fd, k);
    return v ? parseInt(v, 10) : null;
  };
  const deadline = str(fd, "deadline");
  return {
    title: str(fd, "title") || undefined,
    profession: str(fd, "profession") || undefined,
    department: str(fd, "department") || null,
    category: str(fd, "profession") || undefined,
    location: str(fd, "location") || "Axum",
    requiredWorkers: num("requiredWorkers"),
    requiredSkills: str(fd, "requiredSkills") || null,
    educationReq: str(fd, "educationReq") || null,
    experienceReq: num("experienceReq"),
    workingHours: str(fd, "workingHours") || null,
    employmentType: str(fd, "employmentType") || null,
    duration: str(fd, "duration") || null,
    paymentFrequency: str(fd, "paymentFrequency") || null,
    salaryMin: num("salaryMin"),
    salaryMax: num("salaryMax"),
    deadline: deadline ? new Date(deadline) : null,
    description: str(fd, "description") || null,
  };
}

export async function updateJob(
  jobId: string,
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || (user.role !== "EMPLOYER" && user.role !== "OFFICER")) {
    return { ok: false, error: "Not allowed" };
  }
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return { ok: false, error: "Job not found" };
  if (user.role === "EMPLOYER" && job.employerId !== user.id) {
    return { ok: false, error: "Not your job" };
  }
  const title = str(fd, "title");
  const profession = str(fd, "profession");
  if (!title || !profession) return { ok: false, error: "Title and profession required" };

  await prisma.job.update({ where: { id: jobId }, data: jobFormData(fd) });
  await audit(user.id, "job.updated", "Job", jobId, title);

  revalidatePath("/employer/jobs");
  revalidatePath("/worker/jobs");
  revalidatePath("/recruitment");
  return { ok: true };
}

export async function updateJobLifecycle(
  jobId: string,
  fd: FormData
) {
  const user = await getSessionUser();
  if (!user || (user.role !== "EMPLOYER" && user.role !== "OFFICER")) return;
  const action = str(fd, "action").toUpperCase();
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return;
  if (user.role === "EMPLOYER" && job.employerId !== user.id) return;

  const map: Record<string, string> = {
    CLOSE: "CLOSED",
    REOPEN: "OPEN",
    FILL: "FILLED",
    ARCHIVE: "ARCHIVED",
    PUBLISH: "OPEN",
    EXPIRE: "EXPIRED",
  };
  const status = map[action];
  if (!status) return;
  if (action === "PUBLISH" && job.status !== "DRAFT") return;
  if (action === "REOPEN" && !["CLOSED", "FILLED", "EXPIRED"].includes(job.status)) return;

  await prisma.job.update({ where: { id: jobId }, data: { status } });
  await audit(user.id, `job.${action.toLowerCase()}`, "Job", jobId, job.title);

  revalidatePath("/employer/jobs");
  revalidatePath("/worker/jobs");
  revalidatePath("/recruitment");
}

export async function scheduleInterview(
  appId: string,
  fd: FormData
) {
  const user = await getSessionUser();
  if (!user || user.role !== "EMPLOYER") return;
  const app = await prisma.application.findUnique({
    where: { id: appId },
    include: { job: { select: { employerId: true, title: true } } },
  });
  if (!app || app.job.employerId !== user.id) return;

  const when = str(fd, "interviewAt");
  await prisma.application.update({
    where: { id: appId },
    data: {
      status: "INTERVIEW",
      ...(when ? { interviewAt: new Date(when) } : {}),
    },
  });
  await audit(user.id, "application.interview_scheduled", "Application", appId, app.job.title);
  await notify(
    app.workerId,
    `Interview scheduled for ${app.job.title}`,
    "/worker/applications"
  );
  revalidatePath("/employer/applicants");
  revalidatePath("/employer/interviews");
  revalidatePath("/worker/applications");
}

export async function updateEmployerProfile(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "EMPLOYER") {
    return { ok: false, error: "Please log in as an employer" };
  }
  const companyName = str(fd, "companyName");
  if (!companyName) return { ok: false, error: "Company name is required" };
  const empCount = str(fd, "employeeCount");

  await prisma.employerProfile.upsert({
    where: { userId: user.id },
    update: {
      companyName,
      businessType: str(fd, "businessType") || null,
      tin: str(fd, "tin") || null,
      address: str(fd, "address") || null,
      contactPerson: str(fd, "contactPerson") || null,
      employeeCount: empCount ? parseInt(empCount, 10) : null,
    },
    create: {
      userId: user.id,
      companyName,
      businessType: str(fd, "businessType") || null,
      tin: str(fd, "tin") || null,
      address: str(fd, "address") || null,
      contactPerson: str(fd, "contactPerson") || null,
      employeeCount: empCount ? parseInt(empCount, 10) : null,
    },
  });
  await prisma.user.update({
    where: { id: user.id },
    data: { email: str(fd, "email") || null },
  });
  await audit(user.id, "employer.profile_updated", "EmployerProfile", user.id);

  revalidatePath("/employer/profile");
  return { ok: true };
}

// ---- Broker registration & placement tracking (interface 4) ----

export async function registerBroker(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const phone = str(fd, "phone");
  const password = str(fd, "password");
  const fullName = str(fd, "fullName");
  if (!phone || !password || !fullName) {
    return { ok: false, error: "Phone, password and full name are required" };
  }
  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return { ok: false, error: "Phone number already registered" };

  const count = await prisma.brokerProfile.count();
  const brokerCode = `DLB-${String(count + 1).padStart(3, "0")}`;
  const vRef = await nextVerificationRef();

  const user = await prisma.user.create({
    data: {
      phone,
      email: str(fd, "email") || null,
      passwordHash: await bcrypt.hash(password, 10),
      fullName,
      role: "BROKER",
      brokerProfile: {
        create: {
          address: str(fd, "address") || null,
          idNumber: str(fd, "idNumber") || null,
          idType: str(fd, "idType") || null,
          brokerCode,
          bio: str(fd, "bio") || null,
        },
      },
      verification: { create: { role: "BROKER", refNumber: vRef } },
    },
  });

  await audit(user.id, "broker.registered", "User", user.id, brokerCode);
  await createSession(user.id);
  redirect("/broker");
}

export async function updateReferralPlacement(
  referralId: string,
  fd: FormData
) {
  const user = await getSessionUser();
  if (!user || user.role !== "BROKER") return;
  const referral = await prisma.referral.findUnique({ where: { id: referralId } });
  if (!referral || referral.brokerId !== user.id) return;

  const placement = str(fd, "placementStatus").toUpperCase();
  const allowed = ["REFERRED", "INTERVIEW", "SUBMITTED", "PLACED", "REJECTED"];
  if (!allowed.includes(placement)) return;

  const when = str(fd, "interviewAt");
  await prisma.referral.update({
    where: { id: referralId },
    data: {
      placementStatus: placement,
      ...(placement === "PLACED" ? { placedAt: new Date() } : {}),
      ...(when ? { interviewAt: new Date(when) } : {}),
    },
  });
  await audit(user.id, `referral.placement_${placement.toLowerCase()}`, "Referral", referralId, referral.refCode ?? referral.id);
  revalidatePath("/broker/referrals");
  revalidatePath("/broker");
}

// ---- Phone OTP verification & account controls (interface 5) ----

export async function requestOtp(): Promise<ActionResult & { devCode?: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  if (user.phoneVerified) return { ok: false, error: "Phone already verified" };

  const code = String(Math.floor(100000 + Math.random() * 900000));
  await prisma.user.update({
    where: { id: user.id },
    data: { otpCode: code, otpExpires: new Date(Date.now() + 10 * 60 * 1000) },
  });
  await audit(user.id, "phone.otp_requested", "User", user.id);
  const sms = await sendSms(user.phone, `Your DELALA verification code is ${code}. It expires in 10 minutes.`);
  await audit(user.id, sms.ok ? "phone.otp_sent" : "phone.otp_send_failed", "User", user.id, sms.error);
  // Without a configured SMS gateway, expose the code in non-production for demo.
  return { ok: true, devCode: sms.ok || process.env.NODE_ENV === "production" ? undefined : code };
}

export async function verifyOtp(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  const code = str(fd, "otp");
  if (!code) return { ok: false, error: "Enter the OTP code" };
  if (!user.otpCode || user.otpCode !== code) {
    return { ok: false, error: "Invalid OTP code" };
  }
  if (!user.otpExpires || user.otpExpires < new Date()) {
    return { ok: false, error: "OTP expired — request a new one" };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { phoneVerified: true, otpCode: null, otpExpires: null },
  });
  await audit(user.id, "phone.verified", "User", user.id);
  revalidatePath("/settings");
  return { ok: true };
}

export async function suspendUser(userId: string, fd: FormData) {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER" || userId === officer.id) return;
  const reason = str(fd, "reason") || null;
  await prisma.user.update({
    where: { id: userId },
    data: { isActive: false, suspendReason: reason },
  });
  await audit(officer.id, "user.suspended", "User", userId, reason ?? undefined);
  await notify(userId, `Your account has been suspended${reason ? `: ${reason}` : ""}. Contact the administrator.`, "/notifications");
  revalidatePath("/admin");
}

export async function reactivateUser(userId: string) {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return;
  await prisma.user.update({
    where: { id: userId },
    data: { isActive: true, suspendReason: null, failedLoginAttempts: 0, lockedUntil: null },
  });
  await audit(officer.id, "user.reactivated", "User", userId);
  await notify(userId, "Your account has been reactivated.", "/notifications");
  revalidatePath("/admin");
}

export async function createStaffUser(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return { ok: false, error: "Not allowed" };
  const fullName = str(fd, "fullName");
  const phone = str(fd, "phone");
  const password = str(fd, "password") || "Delala@123";
  const role = str(fd, "role") || "SUPPORT_STAFF";
  const email = str(fd, "email") || null;
  if (!fullName || !phone) return { ok: false, error: "Name and phone required" };
  if (!["OFFICER", "SUPPORT_STAFF", "BROKER"].includes(role)) {
    return { ok: false, error: "Invalid role" };
  }
  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return { ok: false, error: "Phone already registered" };
  const user = await prisma.user.create({
    data: {
      fullName,
      phone,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: role as "OFFICER" | "SUPPORT_STAFF" | "BROKER",
      isActive: true,
    },
  });
  await audit(officer.id, "user.staff_created", "User", user.id, `${fullName} (${role})`);
  revalidatePath("/admin");
  return { ok: true };
}

export async function setUserRole(userId: string, fd: FormData) {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER" || userId === officer.id) return;
  const role = str(fd, "role");
  const allowed = ["WORKER", "EMPLOYER", "BROKER", "OFFICER", "SUPPORT_STAFF"];
  if (!allowed.includes(role)) return;
  await prisma.user.update({ where: { id: userId }, data: { role: role as never } });
  await audit(officer.id, "user.role_changed", "User", userId, role);
  revalidatePath("/admin");
}

export async function resetUserPassword(userId: string, fd: FormData) {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return;
  const password = str(fd, "password");
  if (!password || password.length < 6) return;
  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: await bcrypt.hash(password, 10),
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });
  await audit(officer.id, "user.password_reset", "User", userId);
  revalidatePath("/admin");
}

export async function unlockUser(userId: string) {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return;
  await prisma.user.update({
    where: { id: userId },
    data: { lockedUntil: null, failedLoginAttempts: 0 },
  });
  await audit(officer.id, "user.unlocked", "User", userId);
  revalidatePath("/admin");
}

// ---- Matching nominations (interface 7) ----

export async function nominateCandidate(jobId: string, workerId: string) {
  const user = await getSessionUser();
  if (!user || !["BROKER", "OFFICER"].includes(user.role)) return;

  const dup = await prisma.referral.findFirst({ where: { jobId, workerId } });
  if (dup) return;

  const [job, worker] = await Promise.all([
    prisma.job.findUnique({
      where: { id: jobId },
      include: { employer: { include: { employerProfile: true } } },
    }),
    prisma.user.findUnique({ where: { id: workerId }, select: { fullName: true, role: true } }),
  ]);
  if (!job || !worker || worker.role !== "WORKER") return;

  const refCount = await prisma.referral.count();
  await prisma.referral.create({
    data: {
      refCode: `REF-${String(refCount + 1).padStart(3, "0")}`,
      brokerId: user.id,
      workerId,
      jobId,
      workerName: worker.fullName,
      employerName: job.employer?.employerProfile?.companyName ?? job.employer?.fullName ?? null,
      status: "PENDING",
    },
  });

  await audit(user.id, "matching.nominated", "Job", jobId, `${worker.fullName} → ${job.title}`);
  await notify(workerId, `You have been nominated for ${job.title}`, "/worker/jobs");
  revalidatePath("/matching");
  revalidatePath("/broker/referrals");
}

// ---- System management (interface 14) ----

const BACKUP_MODELS = [
  "user", "workerProfile", "employerProfile", "brokerProfile", "job",
  "application", "contract", "contractAmendment", "referral", "payment",
  "complaint", "message", "userBlock", "supportTicket", "notification",
  "feedback", "auditLog", "verification",
] as const;

// delete order: children before parents (FK safe)
const DELETE_ORDER = [
  "contractAmendment", "payment", "message", "userBlock", "notification",
  "feedback", "auditLog", "verification", "complaint", "supportTicket",
  "referral", "contract", "application", "job", "workerProfile",
  "employerProfile", "brokerProfile", "user",
] as const;

// create order: parents before children (FK safe)
const CREATE_ORDER = [
  "user", "workerProfile", "employerProfile", "brokerProfile", "job",
  "application", "contract", "contractAmendment", "referral", "payment",
  "complaint", "supportTicket", "message", "userBlock", "notification",
  "feedback", "auditLog", "verification",
] as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

async function snapshotData(): Promise<Prisma.InputJsonValue> {
  const data: Record<string, unknown[]> = {};
  for (const key of BACKUP_MODELS) {
    data[key] = await db[key].findMany();
  }
  return { exportedAt: new Date().toISOString(), data } as unknown as Prisma.InputJsonValue;
}

export async function runBackup() {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return { ok: false as const, error: "Not allowed" };
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const name = `dev-${stamp}.json`;
  const payload = await snapshotData();
  const json = JSON.stringify(payload);
  await prisma.systemBackup.upsert({
    where: { name },
    create: { name, data: payload, sizeBytes: Buffer.byteLength(json) },
    update: { data: payload, sizeBytes: Buffer.byteLength(json) },
  });
  const all = await prisma.systemBackup.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  const excess = all.slice(0, Math.max(0, all.length - 30));
  if (excess.length) {
    await prisma.systemBackup.deleteMany({
      where: { id: { in: excess.map((b) => b.id) } },
    });
  }
  await audit(officer.id, "system.backup", "Database", undefined, name);
  revalidatePath("/system");
  return { ok: true as const, name };
}

export async function restoreBackup(fd: FormData) {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return { ok: false as const, error: "Not allowed" };
  const name = str(fd, "backup");
  if (!/^(dev|pre-restore)-.*\.json$/.test(name)) return { ok: false as const, error: "Invalid backup file" };
  const backup = await prisma.systemBackup.findUnique({ where: { name } });
  if (!backup) return { ok: false as const, error: "Backup not found" };
  const parsed = backup.data as {
    data: Record<string, Record<string, unknown>[]>;
  };
  // safety snapshot of current state before wiping
  const preName = `pre-restore-${Date.now()}.json`;
  const prePayload = await snapshotData();
  await prisma.systemBackup.create({
    data: {
      name: preName,
      data: prePayload,
      sizeBytes: Buffer.byteLength(JSON.stringify(prePayload)),
    },
  });
  await prisma.$transaction(async (tx) => {
    const t = tx as unknown as Record<string, { deleteMany: () => Promise<unknown>; createMany: (a: { data: unknown[] }) => Promise<unknown> }>;
    for (const key of DELETE_ORDER) {
      if (t[key]) await t[key].deleteMany();
    }
    for (const key of CREATE_ORDER) {
      const rows = parsed.data[key];
      if (rows?.length) await t[key].createMany({ data: rows });
    }
  });
  await audit(officer.id, "system.restore", "Database", undefined, name);
  revalidatePath("/system");
  return { ok: true as const };
}

export async function updateBranding(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const officer = await getSessionUser();
  if (!officer || officer.role !== "OFFICER") return { ok: false, error: "Not allowed" };
  const platformName = str(fd, "platformName") || "DELALA–Axum";
  const tagline = str(fd, "tagline") || "";
  const value = {
    platformName,
    tagline,
    updatedAt: new Date().toISOString(),
  } as Prisma.InputJsonValue;
  await prisma.setting.upsert({
    where: { key: "branding" },
    create: { key: "branding", value },
    update: { value },
  });
  await audit(officer.id, "system.branding_updated", "System", undefined, platformName);
  revalidatePath("/");
  revalidatePath("/system");
  return { ok: true };
}

export async function submitReview(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Not allowed" };

  const contractId = str(fd, "contractId");
  const rating = parseInt(str(fd, "rating"), 10);
  const comment = str(fd, "comment") || null;
  if (!contractId || !rating || rating < 1 || rating > 5) {
    return { ok: false, error: "Invalid review" };
  }

  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      application: { select: { workerId: true } },
      job: { select: { employerId: true, title: true } },
    },
  });
  if (!contract) return { ok: false, error: "Contract not found" };
  if (contract.status !== "SIGNED") {
    return { ok: false, error: "Reviews are available after the contract is signed" };
  }

  const workerId = contract.application.workerId;
  const employerId = contract.job.employerId;
  const revieweeId =
    user.id === workerId ? employerId : user.id === employerId ? workerId : null;
  if (!revieweeId) return { ok: false, error: "Not your contract" };

  const existing = await prisma.review.findUnique({
    where: { contractId_reviewerId: { contractId, reviewerId: user.id } },
  });
  if (existing) return { ok: false, error: "You already reviewed this contract" };

  await prisma.review.create({
    data: { contractId, reviewerId: user.id, revieweeId, rating, comment },
  });
  await notify(revieweeId, `${user.fullName} left you a ${rating}-star review`, "/messages");
  await audit(user.id, "review.created", "Contract", contractId, `Rating ${rating}`);

  revalidatePath("/worker/contracts");
  revalidatePath("/employer/contracts");
  revalidatePath("/worker/profile");
  revalidatePath("/employer/profile");
  return { ok: true };
}

// ---- Favorites, job alerts, bulk verify, call polling ----

export async function toggleFavorite(jobId: string) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const existing = await prisma.favoriteJob.findUnique({
    where: { userId_jobId: { userId: user.id, jobId } },
  });
  if (existing) {
    await prisma.favoriteJob.delete({ where: { id: existing.id } });
  } else {
    await prisma.favoriteJob.create({ data: { userId: user.id, jobId } });
  }
  revalidatePath("/jobs");
  revalidatePath("/worker/jobs");
  revalidatePath("/worker");
}

export async function saveJobAlert(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in first" };
  const keywords = str(fd, "keywords");
  if (!keywords) return { ok: false, error: "Keywords are required" };
  await prisma.jobAlert.create({
    data: { userId: user.id, keywords, location: str(fd, "location") || null },
  });
  revalidatePath("/worker");
  revalidatePath("/worker/profile");
  return { ok: true };
}

export async function deleteJobAlert(id: string) {
  const user = await getSessionUser();
  if (!user) return;
  await prisma.jobAlert.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/worker");
  revalidatePath("/worker/profile");
}

export async function bulkReviewVerification(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") return { ok: false, error: "Not allowed" };
  const decision = str(fd, "decision");
  if (!["APPROVED", "REJECTED"].includes(decision)) return { ok: false, error: "Invalid decision" };
  const ids = fd.getAll("vids").filter((v): v is string => typeof v === "string" && v.length > 0);
  if (ids.length === 0) return { ok: false, error: "Select at least one record" };

  let done = 0;
  for (const id of ids) {
    const v = await prisma.verification.findUnique({ where: { id } });
    if (!v || !["PENDING", "UNDER_REVIEW"].includes(v.status)) continue;
    await prisma.verification.update({
      where: { id },
      data: { status: decision as "APPROVED" | "REJECTED", reviewedBy: user.id, reviewedAt: new Date() },
    });
    if (decision === "APPROVED") {
      if (v.role === "WORKER") {
        await prisma.workerProfile.updateMany({ where: { userId: v.userId }, data: { verified: true, status: "VERIFIED" } });
      } else if (v.role === "EMPLOYER") {
        await prisma.employerProfile.updateMany({ where: { userId: v.userId }, data: { verified: true } });
      }
    }
    await notify(
      v.userId,
      decision === "APPROVED"
        ? `Your ${v.role.toLowerCase()} verification was approved`
        : `Your ${v.role.toLowerCase()} verification was rejected`,
      "/verification"
    );
    done++;
  }
  await audit(user.id, `verification.bulk_${decision.toLowerCase()}`, "Verification", undefined, `${done} records`);
  revalidatePath("/verification/pending");
  revalidatePath("/verification");
  return { ok: true };
}

export async function getIncomingCall() {
  const user = await getSessionUser();
  if (!user) return null;
  const since = new Date(Date.now() - 120_000);
  const msg = await prisma.message.findFirst({
    where: {
      recipientId: user.id,
      read: false,
      body: { startsWith: "VCALL:" },
      createdAt: { gt: since },
    },
    include: { sender: { select: { fullName: true } } },
    orderBy: { createdAt: "desc" },
  });
  if (!msg) return null;
  await prisma.message.update({
    where: { id: msg.id },
    data: { read: true, deliveredAt: new Date() },
  });
  return { room: msg.body.slice(6), from: msg.sender.fullName };
}

// ---- Password reset via OTP (forgot password) ----

export async function requestPasswordReset(phone: string): Promise<ActionResult & { devCode?: string }> {
  const p = phone.trim();
  if (!p) return { ok: false, error: 'Enter your phone number' };
  const user = await prisma.user.findUnique({ where: { phone: p } });
  // Same response whether or not the account exists — avoids leaking registered numbers.
  if (!user) {
    await audit(undefined, 'password.reset_requested_unknown', 'User', undefined, p);
    return { ok: true };
  }
  if (!user.isActive) return { ok: false, error: 'This account is suspended. Contact the administrator.' };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await prisma.user.update({
    where: { id: user.id },
    data: { otpCode: code, otpExpires: new Date(Date.now() + 10 * 60 * 1000) },
  });
  await audit(user.id, 'password.reset_requested', 'User', user.id);
  const sms = await sendSms(
    user.phone,
    `Your DELALA password reset code is ${code}. It expires in 10 minutes. If you did not request this, ignore this message.`
  );
  await audit(user.id, sms.ok ? 'password.reset_code_sent' : 'password.reset_code_send_failed', 'User', user.id, sms.error);
  return { ok: true, devCode: sms.ok || process.env.NODE_ENV === 'production' ? undefined : code };
}

export async function resetPasswordWithOtp(
  _prev: ActionResult | null,
  fd: FormData
): Promise<ActionResult> {
  const phone = str(fd, 'phone').trim();
  const code = str(fd, 'otp');
  const password = str(fd, 'password');
  const confirm = str(fd, 'confirm');
  if (!phone || !code || !password) return { ok: false, error: 'Phone, code and new password are required' };
  if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters' };
  if (password !== confirm) return { ok: false, error: 'Passwords do not match' };
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) return { ok: false, error: 'Invalid code or phone number' };
  if (!user.otpCode || user.otpCode !== code) {
    return { ok: false, error: 'Invalid verification code' };
  }
  if (!user.otpExpires || user.otpExpires < new Date()) {
    return { ok: false, error: 'Code expired — request a new one' };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(password, 10),
      otpCode: null,
      otpExpires: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });
  await audit(user.id, 'password.reset_completed', 'User', user.id);
  return { ok: true };
}
