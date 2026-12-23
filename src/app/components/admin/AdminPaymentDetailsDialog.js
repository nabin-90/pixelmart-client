"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

import OrderStatusBadge from "@/app/components/dashboard/OrderStatusBadge";
import { Button } from "@/app/components/ui/button";
import { formatDate, formatPrice } from "@/lib/format";

function DetailRow({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[15px] font-semibold break-words text-ink">
        {children}
      </dd>
    </div>
  );
}

/**
 * Admin read-only view of one payment's safe validation details.
 * Shows only server-sanitized fields (provider, session status,
 * verified paid timestamp, webhook event trail, sanitized error
 * summary) — never Stripe secrets, session ids, or card data.
 * Orders without a verified transaction show an explicit
 * unavailable state instead of any invented identifier.
 */
export default function AdminPaymentDetailsDialog({ payment, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  if (!payment) return null;

  const hasTransaction = Boolean(payment.transactionId);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-payment-details-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="admin-payment-details-title"
              className="truncate text-xl font-extrabold tracking-tight text-ink"
            >
              Payment details
            </h2>
            <p className="mt-1 truncate font-mono text-xs text-ink/55">
              Order {payment.orderId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3">
          <OrderStatusBadge status={payment.paymentStatus} />
        </div>

        {!hasTransaction && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-600/20">
            <strong>No verified transaction yet.</strong> This order has no
            PaymentIntent id because it has not been paid — unpaid orders
            stay visibly unpaid until Stripe verifies payment through the
            webhook.
          </p>
        )}

        <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-ink/8 pt-5 sm:grid-cols-2">
          <DetailRow label="Transaction ID">
            {hasTransaction ? (
              <span className="font-mono text-sm break-all">
                {payment.transactionId}
              </span>
            ) : (
              "Not available"
            )}
          </DetailRow>
          <DetailRow label="Amount">{formatPrice(payment.amount)}</DetailRow>
          <DetailRow label="Buyer">
            {payment.buyer?.name || "Unknown buyer"}
          </DetailRow>
          <DetailRow label="Buyer email">
            {payment.buyer?.email || "—"}
          </DetailRow>
          <DetailRow label="Gateway">{payment.gateway || "—"}</DetailRow>
          <DetailRow label="Session status">
            {payment.sessionStatus || "—"}
          </DetailRow>
          <DetailRow label="Validation date">
            {payment.validationDate
              ? formatDate(payment.validationDate)
              : "Not verified"}
          </DetailRow>
          <DetailRow label="Verified paid at">
            {formatDate(payment.paidAt)}
          </DetailRow>
          {payment.lastPaymentError && (
            <DetailRow label="Payment error">
              {payment.lastPaymentError.code
                ? `${payment.lastPaymentError.code} — `
                : ""}
              {payment.lastPaymentError.message || "Payment failed"}
            </DetailRow>
          )}
          <DetailRow label="Webhook events">
            {payment.webhookEventCount ?? 0} recorded
          </DetailRow>
          {payment.latestWebhookEvent && (
            <DetailRow label="Latest webhook event">
              <span className="font-mono text-xs break-all">
                {payment.latestWebhookEvent.type}
              </span>{" "}
              · {formatDate(payment.latestWebhookEvent.processedAt)}
            </DetailRow>
          )}
        </dl>

        <div className="mt-7 flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-11 rounded-full px-6 font-semibold"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
