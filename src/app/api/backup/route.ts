import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "OFFICER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const file = req.nextUrl.searchParams.get("file") ?? "";
  if (!/^(dev|pre-restore)-.*\.json$/.test(file)) {
    return new NextResponse("Invalid file", { status: 400 });
  }
  const backup = await prisma.systemBackup.findUnique({ where: { name: file } });
  if (!backup) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(JSON.stringify(backup.data), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${file}"`,
    },
  });
}
