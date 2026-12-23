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
 * Admin read-only view of one order with its safe payment summary
 * and webhook event trail. Presentational only — there is
 * deliberately no "mark as paid" action here or anywhere in the
 * admin UI; only the verified Stripe webhook can pay an order.
 */
export default function AdminOrderDetailsDialog({
  order,
  isLoading = false,
  onClose,
}) {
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

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-order-details-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="admin-order-details-title"
              className="truncate text-xl font-extrabold tracking-tight text-ink"
            >
              Order details
            </h2>
            {order && (
              <p className="mt-1 truncate font-mono text-xs text-ink/55">
                {order.id}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {isLoading || !order ? (
          <div aria-busy="true" className="mt-6 animate-pulse space-y-3">
            <div className="h-4 w-2/3 rounded-md bg-ink/10" />
            <div className="h-4 w-1/2 rounded-md bg-ink/10" />
            <div className="h-4 w-3/4 rounded-md bg-ink/10" />
          </div>
        ) : (
          <>
            <div className="mt-3">
              <OrderStatusBadge status={order.status} />
            </div>

            <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-ink/8 pt-5 sm:grid-cols-2">
              <DetailRow label="Buyer">
                {order.buyer?.name || "Unknown buyer"}
              </DetailRow>
              <DetailRow label="Buyer email">
                {order.buyer?.email || "—"}
              </DetailRow>
              <DetailRow label="Order date">{formatDate(order.createdAt)}</DetailRow>
              <DetailRow label="Total amount">
                {formatPrice(order.totalAmount)}
              </DetailRow>
            </dl>

            <div className="mt-6 border-t border-ink/8 pt-5">
              <h3 className="text-sm font-bold tracking-wide text-ink uppercase">
                Purchased products
              </h3>
              <ul className="mt-3 space-y-2">
                {(order.items || []).map((item, index) => (
                  <li
                    key={`${item.productId}-${index}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-sand/60 px-4 py-3 text-sm"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">
                        {item.name || "Product"}
                      </span>
                      <span className="block text-xs text-ink/55">
                        by {item.sellerName || "Unknown seller"} · qty{" "}
                        {item.quantity ?? 1}
                      </span>
                    </span>
                    <span className="font-bold text-ink">
                      {formatPrice(item.unitPrice)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-ink/8 pt-5">
              <h3 className="text-sm font-bold tracking-wide text-ink uppercase">
                Payment summary
              </h3>
              <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <DetailRow label="Gateway">
                  {order.payment?.provider || "—"}
                </DetailRow>
                <DetailRow label="Session status">
                  {order.payment?.sessionStatus || "—"}
                </DetailRow>
                <DetailRow label="Transaction ID">
                  {order.payment?.transactionId || "Not available"}
                </DetailRow>
                <DetailRow label="Verified paid at">
                  {formatDate(order.payment?.paidAt)}
                </DetailRow>
                {order.payment?.lastPaymentError && (
                  <DetailRow label="Payment error">
                    {order.payment.lastPaymentError.code
                      ? `${order.payment.lastPaymentError.code} — `
                      : ""}
                    {order.payment.lastPaymentError.message || "Payment failed"}
                  </DetailRow>
                )}
              </dl>
            </div>

            {(order.webhookEvents || []).length > 0 && (
              <div className="mt-6 border-t border-ink/8 pt-5">
                <h3 className="text-sm font-bold tracking-wide text-ink uppercase">
                  Webhook events
                </h3>
                <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
                  {order.webhookEvents.map((event) => (
                    <li
                      key={event.id}
                      className="flex flex-wrap items-baseline justify-between gap-x-4"
                    >
                      <span className="font-mono text-xs">{event.type}</span>
                      <span>{formatDate(event.processedAt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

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
          </>
        )}
      </div>
    </div>
  );
}
