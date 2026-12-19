import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const SECRET = process.env.AUTH_SECRET || "delala-dev-secret-change-me";
const COOKIE = "delala_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export async function createSession(userId: string) {
  const store = await cookies();
  const value = `${userId}.${sign(userId)}`;
  store.set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSessionUser() {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  const [userId, sig] = raw.split(".");
  if (!userId || !sig || sign(userId) !== sig) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    include: { workerProfile: true, employerProfile: true, brokerProfile: true },
  });
}

const ROLE_HOME: Record<string, string> = {
  WORKER: "/worker",
  EMPLOYER: "/employer",
  BROKER: "/broker",
  OFFICER: "/verification",
  SUPPORT_STAFF: "/support",
};

// Sections only visible to specific roles; everything else requires login.
const SECTION_ROLES: Record<string, string[]> = {
  worker: ["WORKER"],
  employer: ["EMPLOYER"],
  broker: ["BROKER"],
  verification: ["OFFICER"],
  admin: ["OFFICER"],
  system: ["OFFICER"],
  labor: ["OFFICER"],
};

export async function requireUser(activeHref: string) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const section = activeHref.split("/")[1] ?? "";
  const allowed = SECTION_ROLES[section];
  if (allowed && !allowed.includes(user.role)) {
    redirect(ROLE_HOME[user.role] ?? "/");
  }
  return user;
}
