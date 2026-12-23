"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  PackageSearch,
  RotateCcw,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import PayNowButton from "@/app/components/orders/PayNowButton";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet } from "@/lib/api-client";
import { classifyOrderPaymentState } from "@/lib/payment-failure-state.mjs";
import { formatDate, formatPrice } from "@/lib/format";

/**
 * Dedicated Payment Failed page. The "failed" claim is shown ONLY
 * when the server has a recorded, sanitized payment error for
 * this order (written by the verified Stripe webhook); a pending
 * order without one is honestly described as merely awaiting
 * payment. This page can never mark an order paid — retrying
 * goes through the normal server-created Stripe Checkout session.
 */
export default function PaymentFailedPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, order: null, error: null });
  const requestKey = `${id}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.order === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/orders/${encodeURIComponent(id)}`, {
      auth: true,
      signal: controller.signal,
    })
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, order: data ?? null, error: null });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            order: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load this order.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id, requestKey]);

  const refresh = () => setNonce((n) => n + 1);

  const shell = (children) => (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/dashboard/buyer/orders"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-brand-dark focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none rounded"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to your orders
      </Link>
      <div className="mt-5">
        <OverviewHeader
          eyebrow="Buyer dashboard"
          title="Payment failed"
          description="Details of your latest payment attempt, as recorded by the server."
        />
      </div>
      {children}
    </section>
  );

  if (isInitialLoading) {
    return shell(
      <div className="mt-8">
        <ListSkeleton rows={2} />
      </div>
    );
  }

  if (result.error && isCurrent) {
    const isNotFound = result.error.status === 404;
    const failedPath = `/dashboard/buyer/orders/${id}/failed`;
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={isNotFound ? PackageSearch : TriangleAlert}
          title={isNotFound ? "Order not found" : "Couldn't load this order"}
          description={
            isNotFound
              ? "This order doesn't exist or isn't one of yours."
              : result.error.message
          }
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link
                  href={`/login?callbackURL=${encodeURIComponent(failedPath)}`}
                >
                  Log in again
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-full px-6 font-semibold"
              >
                <Link href={getRoleDashboardPath(user?.role)}>
                  Go to my dashboard
                </Link>
              </Button>
            </>
          ) : result.error.status === 403 ? (
            <Button asChild className="h-11 rounded-full px-6 font-bold">
              <Link href={getRoleDashboardPath(user?.role)}>
                Go to my dashboard
              </Link>
            </Button>
          ) : isNotFound ? (
            <Button asChild className="h-11 rounded-full px-6 font-bold">
              <Link href="/dashboard/buyer/orders">View your orders</Link>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={refresh}
              className="h-11 rounded-full px-6 font-bold"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          )}
        </EmptyState>
      </div>
    );
  }

  const order = result.order;
  const paymentState = classifyOrderPaymentState(order);
  const isPaid = paymentState === "paid";
  const isFailed = paymentState === "failed";
  const failure = isFailed ? order.payment.lastPaymentError : null;

  return shell(
    <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <span
          className={
            isPaid
              ? "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime-pop/60 text-ink"
              : "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700"
          }
        >
          {isPaid ? (
            <Check className="h-8 w-8" aria-hidden="true" />
          ) : (
            <XCircle className="h-8 w-8" aria-hidden="true" />
          )}
        </span>
        <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
          {isPaid
            ? "This order is already paid"
            : isFailed
              ? "Payment failed"
              : "Payment not completed"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/65">
          {isPaid ? (
            <>
              <strong className="font-bold text-ink">Paid.</strong> This order
              was already confirmed — no further payment is needed.
            </>
          ) : isFailed ? (
            <>
              Your payment did not go through. This order is{" "}
              <strong className="font-bold text-ink">
                still awaiting payment and is not paid
              </strong>{" "}
              — try paying again below whenever you&apos;re ready.
            </>
          ) : (
            <>
              We don&apos;t have a verified payment failure recorded for this
              order. It remains{" "}
              <strong className="font-bold text-ink">awaiting payment</strong>{" "}
              — pay again whenever you&apos;re ready, or return to it later
              from Your Orders.
            </>
          )}
        </p>
      </div>

      {order && (
        <dl className="mx-auto mt-6 grid max-w-md gap-x-6 gap-y-4 border-t border-ink/8 pt-5 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Order ID
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold break-all text-ink">
              {order.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Total
            </dt>
            <dd className="mt-1 text-lg font-extrabold text-ink">
              {formatPrice(order.totalAmount)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Ordered
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatDate(order.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Status
            </dt>
            <dd className="mt-1">
              {isPaid ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-pop/60 px-3 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Paid
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold tracking-wide text-amber-800 uppercase ring-1 ring-amber-600/25">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Awaiting payment
                </span>
              )}
            </dd>
          </div>
          {failure && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
                Recorded payment error
              </dt>
              <dd className="mt-1 font-semibold text-red-700">
                {failure.code ? `${failure.code} — ` : ""}
                {failure.message || "Payment failed"}
              </dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!isPaid && order && (
          <PayNowButton orderId={order.id} label="Try paying again" />
        )}
        <Button
          asChild
          variant={!isPaid ? "outline" : "default"}
          className="h-11 rounded-full px-6 font-bold shadow-sm"
        >
          <Link href="/dashboard/buyer/orders">Back to your orders</Link>
        </Button>
      </div>
    </div>
  );
}
