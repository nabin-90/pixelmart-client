import { Check, Clock } from "lucide-react";

/**
 * Order/payment status pill shared by the admin orders and
 * payments pages. Mirrors the buyer orders page treatment:
 * paid (verified) vs awaiting payment — an unpaid order is
 * always visibly unpaid.
 */
export default function OrderStatusBadge({ status }) {
  if (status === "paid") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-pop/60 px-3 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Paid
      </span>
    );
  }
  if (status === "pending_payment") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold tracking-wide text-amber-800 uppercase ring-1 ring-amber-600/25">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Awaiting payment
      </span>
    );
  }
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";
  return (
    <span className="inline-flex items-center rounded-full bg-sand px-3 py-1 text-[11px] font-bold tracking-wide text-ink/60 uppercase ring-1 ring-ink/10">
      {label}
    </span>
  );
}
