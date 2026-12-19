import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { getPaymentsLedger } from "@/lib/queries";

export const instant = false;

function parseDate(v: string | null): Date | undefined {
  if (!v) return undefined;
  const d = new Date(v);
  return isNaN(d.getTime()) ? undefined : d;
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const url = new URL(req.url);
  const isOfficer = user.role === "OFFICER";
  const brokerId = user.role === "BROKER" ? user.id : isOfficer ? url.searchParams.get("broker") ?? undefined : undefined;
  if (!brokerId && user.role !== "OFFICER") {
    // non-broker/officer roles see their own scoped (empty) ledger
  }

  const ledger = await getPaymentsLedger({
    brokerId,
    status: url.searchParams.get("status") ?? undefined,
    kind: url.searchParams.get("kind") ?? undefined,
    from: parseDate(url.searchParams.get("from")),
    to: parseDate(url.searchParams.get("to")),
  });

  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const header = ["PaymentID", "Date", "Broker", "Description", "Kind", "Method", "TxnRef", "Payer", "AmountETB", "Status"];
  const rows = ledger.map((p) =>
    [p.code, p.date, p.broker, p.description, p.kind, p.method, p.txnRef, p.payer, p.amount, p.status].map(esc).join(",")
  );
  const csv = [header.map(esc).join(","), ...rows].join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="delala-payments-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
