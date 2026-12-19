import { reviewVerification } from "@/app/actions";
import { CheckCircle2, FileText, XCircle } from "lucide-react";

export default function ReviewButtons({
  verificationId,
  approveLabel,
  rejectLabel,
}: {
  verificationId: string;
  approveLabel: string;
  rejectLabel: string;
}) {
  return (
    <form
      action={reviewVerification.bind(null, verificationId)}
      className="flex flex-col items-end gap-1.5"
    >
      <input
        type="text"
        name="note"
        placeholder="Note / reason (optional)"
        className="w-44 rounded-lg border border-stone-200 px-2 py-1 text-[11px]"
      />
      <div className="flex justify-end gap-1.5">
        <button
          type="submit"
          name="decision"
          value="APPROVED"
          className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-brand-500"
        >
          <CheckCircle2 className="h-3 w-3" />
          {approveLabel}
        </button>
        <button
          type="submit"
          name="decision"
          value="REQUEST_DOCS"
          className="inline-flex items-center gap-1 rounded-lg border border-gold-300 bg-gold-50 px-2.5 py-1.5 text-[11px] font-bold text-gold-700 transition hover:bg-gold-100"
        >
          <FileText className="h-3 w-3" />
          Request docs
        </button>
        <button
          type="submit"
          name="decision"
          value="REJECTED"
          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-50"
        >
          <XCircle className="h-3 w-3" />
          {rejectLabel}
        </button>
      </div>
    </form>
  );
}
