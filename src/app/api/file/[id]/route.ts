import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const up = await prisma.upload.findUnique({ where: { id } });
  if (!up) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(up.data), {
    headers: {
      "Content-Type": up.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
