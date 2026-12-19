import { getSessionUser } from "@/lib/auth";
import { getLaborData } from "@/lib/queries";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "OFFICER" && user.role !== "SUPPORT_STAFF")) {
    return new Response("Forbidden", { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const data = await getLaborData({
    from: from ? new Date(from) : undefined,
    to: to ? new Date(to + "T23:59:59") : undefined,
  });

  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines: string[] = [];
  lines.push("SECTION,KEY,VALUE");
  for (const [k, v] of Object.entries(data.totals)) lines.push(`OVERVIEW,${k},${v}`);
  for (const j of data.jobsByLocation) lines.push(`LOCATION,${esc(j.location)},${j.count}`);
  for (const s of data.jobsByStatus) lines.push(`JOB_STATUS,${s.status},${s.count}`);
  for (const j of data.jobsByProfession) lines.push(`DEMAND,${esc(j.profession)},${j.count}`);
  for (const p of data.topProfessions) lines.push(`SUPPLY,${esc(p.occupation)},${p.count}`);
  for (const d of data.demandVsSupply) lines.push(`DEMAND_SUPPLY,${esc(d.profession)},demand=${d.demand},supply=${d.supply},gap=${d.gap}`);
  for (const m of data.monthlyTrend) lines.push(`TREND,${m.month},${m.count}`);
  for (const b of data.brokerPerformance) lines.push(`BROKER,${esc(b.name)},referrals=${b.referrals},commission=${b.commission}`);
  for (const c of data.compliance) lines.push(`COMPLIANCE,${c.status},${c.count}`);

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="labor-market-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
