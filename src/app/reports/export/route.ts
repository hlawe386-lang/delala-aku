import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getReportData } from "@/lib/queries";

function csvCell(v: unknown) {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const sp = req.nextUrl.searchParams;
  const from = sp.get("from") ? new Date(sp.get("from")!) : undefined;
  const to = sp.get("to") ? new Date(sp.get("to")! + "T23:59:59") : undefined;
  const brokerId = user.role === "OFFICER" && sp.get("broker") ? sp.get("broker")! : undefined;

  const d = await getReportData(user, { from, to, brokerId });

  const lines: string[] = ["Section,Field,Value"];
  const add = (section: string, rows: [string, unknown][]) => {
    for (const [k, v] of rows) lines.push([section, k, v].map(csvCell).join(","));
  };

  add("Overview", [
    ["Jobs", d.jobs], ["Open Jobs", d.openJobs], ["Applications", d.applications],
    ["Hired", d.hiredApps], ["Verified Workers", d.verifiedWorkers],
    ["Signed Contracts", `${d.signedContracts}/${d.contractsTotal}`],
  ]);
  if (d.workers !== null) add("Workers", [["Total Workers", d.workers]]);
  if (d.employers !== null) add("Employers", [["Total Employers", d.employers]]);

  lines.push("", "Applications By Status,Status,Count");
  for (const g of d.statusGroups) lines.push(["", g.status, g.count].map(csvCell).join(","));

  lines.push("", "Monthly Trend,Month,Applications");
  for (const m of d.monthlyTrend) lines.push(["", m.month, m.count].map(csvCell).join(","));

  lines.push("", "Referrals,Ref#,Worker,Job,Broker,Commission,Status,Date");
  for (const rf of d.referralsDetail)
    lines.push(["", rf.refCode, rf.worker, rf.job, rf.broker, rf.commission, rf.status, rf.date].map(csvCell).join(","));

  lines.push("", "Payments,Code,Amount,Kind,Method,Status,Date");
  for (const p of d.recentPayments)
    lines.push(["", p.paymentCode, p.amount, p.kind, p.method, p.status, p.date].map(csvCell).join(","));

  lines.push("", "Top Jobs,Title,Employer,Applications");
  for (const j of d.topJobs)
    lines.push(["", j.title, j.employer, j.count].map(csvCell).join(","));

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="delala-report-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
