import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const file = req.nextUrl.searchParams.get("file") ?? "";
  if (!/^dev-.*\.json$/.test(file)) {
    return new NextResponse("Invalid file", { status: 400 });
  }
  const p = path.join(process.cwd(), "backups", file);
  if (!fs.existsSync(p)) return new NextResponse("Not found", { status: 404 });
  const data = fs.readFileSync(p);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${file}"`,
    },
  });
}
