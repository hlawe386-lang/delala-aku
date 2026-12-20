import LegalDoc from "@/components/legal/LegalDoc";

export default function RefundPage() {
  return (
    <LegalDoc
      title="Refund & Cancellation Policy"
      updated="December 20, 2026"
      sections={[
        {
          heading: "1. Scope",
          body: [
            "This policy explains when payments made through Delala — including broker commissions, employer service fees, and placement fees — can be refunded or cancelled.",
          ],
        },
        {
          heading: "2. Before Service Is Rendered",
          body: [
            "If a payment was made in error, or a service was not delivered (for example, a duplicate payment or a cancelled referral before any placement activity), you may request a full refund.",
            "To request a refund, contact us at +251-940-140-007 or via Telegram @alemu_tesfay with your payment code or transaction reference. Refunds are processed back through Chapa to the original payment method and typically take 3–7 business days.",
          ],
        },
        {
          heading: "3. After Service Is Rendered",
          body: [
            "Broker commissions are earned once a worker is successfully referred and placed. If a placement is cancelled by mutual agreement before the worker starts work, the commission may be partially or fully refunded subject to review.",
            "Employer service fees for posted jobs are non-refundable once the job listing has been published and actively used, except where the Platform failed to deliver the service due to technical fault.",
            "If you believe a charge was made incorrectly, file a complaint through the Platform or contact support — each case is reviewed individually.",
          ],
        },
        {
          heading: "4. Disputed Transactions",
          body: [
            "If you dispute a payment, do not withhold agreed wages or commissions unilaterally. Raise the dispute through the Platform's complaints system so both parties and our officers can review the evidence.",
            "Fraudulent chargebacks or false refund claims may result in account suspension.",
          ],
        },
        {
          heading: "5. Processing Time",
          body: [
            "Approved refunds are initiated within 5 business days. The time for funds to appear depends on your bank or mobile-money provider (usually 3–7 business days).",
          ],
        },
        {
          heading: "6. Contact",
          body: [
            "Refund requests: +251-940-140-007 · Telegram @alemu_tesfay · Facebook: Delala Axum.",
          ],
        },
      ]}
    />
  );
}
