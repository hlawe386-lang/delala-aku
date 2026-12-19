import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { chapaVerify, appUrl } from "@/lib/chapa";

// Chapa redirects here after checkout. We verify server-side before marking paid.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const txRef = searchParams.get("tx_ref") ?? searchParams.get("trx_ref");
  if (!txRef) {
    return NextResponse.redirect(`${appUrl()}/commissions?paid=failed`);
  }

  const verification = await chapaVerify(txRef);
  const payment = await prisma.payment.findFirst({
    where: { txnRef: txRef },
    include: { referral: true },
  });

  if (verification.verified && payment && payment.status === "PENDING") {
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paymentMethod: "CHAPA",
          txnRef: txRef,
        },
      }),
      ...(payment.referralId
        ? [
            prisma.referral.update({
              where: { id: payment.referralId },
              data: { status: "PAID" },
            }),
          ]
        : []),
    ]);
    if (payment.userId) {
      await prisma.notification.create({
        data: {
          userId: payment.userId,
          text: `Payment received — commission ${payment.paymentCode ?? ""} confirmed via Chapa (${payment.amount} ${payment.currency})`,
          link: "/commissions",
        },
      });
    }
    await prisma.auditLog.create({
      data: {
        actorId: null,
        action: "payment.chapa_verified",
        entity: "Payment",
        entityId: payment.id,
        detail: txRef,
      },
    });
    return NextResponse.redirect(`${appUrl()}/commissions?paid=1`);
  }

  return NextResponse.redirect(`${appUrl()}/commissions?paid=failed`);
}
