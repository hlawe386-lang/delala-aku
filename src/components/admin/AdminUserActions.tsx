"use client";

import { useActionState, useTransition } from "react";
import { createStaffUser, resetUserPassword, setUserRole, unlockUser, type ActionResult } from "@/app/actions";
import type { Dict } from "@/lib/i18n";
import { inputCls } from "@/components/register/RegisterShell";

const initial: ActionResult = { ok: true };
const sel =
  "rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-600 outline-none focus:border-emerald-500";
const roles = ["WORKER", "EMPLOYER", "BROKER", "OFFICER", "SUPPORT_STAFF"];

export function RoleSelect({ userId, role }: { userId: string; role: string }) {
  const [pending, start] = useTransition();
  return (
    <form
      action={(fd) => start(() => setUserRole(userId, fd))}
      className="inline-flex items-center gap-1"
    >
      <select name="role" defaultValue={role} className={sel} disabled={pending}>
        {roles.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <button type="submit" className="rounded-lg bg-stone-700 px-2 py-1 text-[10px] font-bold text-white hover:bg-stone-600" disabled={pending}>
        ✓
      </button>
    </form>
  );
}

export function PasswordReset({ userId, a }: { userId: string; a: Dict["admin"] }) {
  const [pending, start] = useTransition();
  return (
    <form
      action={(fd) => start(() => resetUserPassword(userId, fd))}
      className="flex items-center gap-1"
    >
      <input name="password" required minLength={6} placeholder={a.newPassword} className="w-24 rounded-lg border border-stone-200 px-2 py-1 text-[11px]" />
      <button type="submit" disabled={pending} className="rounded-lg border border-sky-200 px-2 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-50">
        {a.resetPassword}
      </button>
    </form>
  );
}

export function UnlockButton({ userId, a }: { userId: string; a: Dict["admin"] }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => unlockUser(userId))}
      className="rounded-lg border border-amber-200 px-2 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-50"
    >
      {a.unlock}
    </button>
  );
}

export default function StaffForm({ a }: { a: Dict["admin"] }) {
  const [state, formAction, pending] = useActionState(createStaffUser, initial);
  return (
    <form action={formAction} className="grid gap-3 rounded-xl border border-stone-100 bg-stone-50 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <input name="fullName" required placeholder={a.staffName} className={inputCls} />
      <input name="phone" required placeholder={a.staffPhone} className={inputCls} />
      <input name="email" type="email" placeholder={a.staffEmail} className={inputCls} />
      <select name="role" className={inputCls} defaultValue="SUPPORT_STAFF">
        <option value="SUPPORT_STAFF">SUPPORT_STAFF</option>
        <option value="OFFICER">OFFICER</option>
        <option value="BROKER">BROKER</option>
      </select>
      <input name="password" placeholder={a.staffPassword} className={inputCls} />
      <div className="sm:col-span-2 lg:col-span-5 flex items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-xl bg-emerald-700 px-6 py-2 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-60">
          {pending ? "..." : a.createStaff}
        </button>
        {state.error && <span className="text-xs font-semibold text-red-600">{state.error}</span>}
        {state.ok && !state.error && <span className="text-xs font-semibold text-emerald-700">{a.staffCreated}</span>}
      </div>
    </form>
  );
}
