"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Check,
  Clock,
  Loader2,
  PackageSearch,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";

import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";

const MAX_POLL_ATTEMPTS = 10;
const POLL_INTERVAL_MS = 2000;

/**
 * Stripe return page. Payment is confirmed ONLY by polling the
 * buyer's own order endpoint until the server (via verified
 * webhook) reports status "paid" — the session_id query parameter
 * and this redirect itself are never treated as proof of payment.
 */
export default function PaymentSuccessPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [pollNonce, setPollNonce] = useState(0);
  const [state, setState] = useState({
    phase: "confirming", // confirming | paid | timeout | error
    order: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    let timer = null;

    const poll = async (attempt) => {
      try {
        const order = await apiGet(`/orders/${encodeURIComponent(id)}`, {
          auth: true,
          signal: controller.signal,
        });
        if (cancelled) return;
        if (order?.status === "paid") {
          setState({ phase: "paid", order, error: null });
          return;
        }
        if (attempt >= MAX_POLL_ATTEMPTS) {
          setState({ phase: "timeout", order, error: null });
          return;
        }
        timer = setTimeout(() => poll(attempt + 1), POLL_INTERVAL_MS);
      } catch (err) {
        if (cancelled || err?.name === "AbortError") return;
        const status = err?.status ?? 0;
        // Auth/not-found are terminal; anything else retries.
        if ((status === 401 || status === 403 || status === 404) || attempt >= MAX_POLL_ATTEMPTS) {
          setState({
            phase: "error",
            order: null,
            error: {
              status,
              message: err?.message || "Could not confirm your payment.",
            },
          });
          return;
        }
        timer = setTimeout(() => poll(attempt + 1), POLL_INTERVAL_MS);
      }
    };

    poll(1);
    return () => {
      cancelled = true;
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [id, pollNonce]);

  const shell = (children) => (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title="Payment confirmation"
        description="We are confirming your payment with Stripe through the server."
      />
      {children}
    </section>
  );

  if (state.phase === "error") {
    const isNotFound = state.error.status === 404;
    const successPath = `/dashboard/buyer/orders/${id}/success`;
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={isNotFound ? PackageSearch : TriangleAlert}
          title={isNotFound ? "Order not found" : "Couldn't confirm payment"}
          description={
            isNotFound
              ? "This order doesn't exist or isn't one of yours."
              : state.error.message
          }
        >
          {state.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link
                  href={`/login?callbackURL=${encodeURIComponent(successPath)}`}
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
          ) : isNotFound ? (
            <Button asChild className="h-11 rounded-full px-6 font-bold">
              <Link href="/dashboard/buyer/orders">View your orders</Link>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => setPollNonce((n) => n + 1)}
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

  if (state.phase === "paid" && state.order) {
    const order = state.order;
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 text-center shadow-sm sm:p-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime-pop/60 text-ink">
          <Check className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
          Payment confirmed
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/65">
          <strong className="font-bold text-ink">Paid.</strong> Thank you —
          your order is confirmed below. Digital delivery arrives in a later
          phase.
        </p>
        <dl className="mx-auto mt-6 grid max-w-md gap-x-6 gap-y-4 border-t border-ink/8 pt-5 text-left text-[15px] sm:grid-cols-2">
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
              Total paid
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-pop/60 px-3 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Paid
              </span>
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-11 rounded-full px-6 font-bold shadow-sm">
            <Link href="/dashboard/buyer/orders">View your orders</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full px-6 font-semibold"
          >
            <Link href="/products">Continue browsing</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (state.phase === "timeout") {
    return shell(
      <div className="mt-8 rounded-2xl border border-amber-600/25 bg-amber-50 p-6 text-center shadow-sm sm:p-8" role="status">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-800">
          <Clock className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
          Payment not confirmed yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/70">
          We couldn&apos;t confirm your payment within a few seconds. It may
          still be processing — your order remains{" "}
          <strong className="font-bold text-ink">awaiting payment</strong> and
          is <strong className="font-bold text-ink">not paid</strong> until
          Stripe confirms it. Check again, or look in Your Orders.
        </p>
        {state.order && (
          <p className="mt-3 text-sm text-ink/60">
            Order {state.order.id} · {formatPrice(state.order.totalAmount)}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={() => {
              setState((prev) => ({ ...prev, phase: "confirming", error: null }));
              setPollNonce((n) => n + 1);
            }}
            className="h-11 rounded-full px-6 font-bold shadow-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Check again
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full bg-white px-6 font-semibold"
          >
            <Link href="/dashboard/buyer/orders">View your orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  // confirming
  return shell(
    <div
      aria-busy="true"
      className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 text-center shadow-sm sm:p-8"
    >
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sand text-primary">
        <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
        Confirming your payment…
      </h2>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/65">
        Stripe has returned you to PixelMart. We only mark this order Paid
        once the server verifies the payment — this usually takes a few
        seconds.
      </p>
      <p className="mt-3 font-mono text-xs break-all text-ink/45">{id}</p>
    </div>
  );
}
