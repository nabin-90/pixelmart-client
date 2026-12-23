"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Clock, Download, Loader2, Package, RotateCcw, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import PayNowButton from "@/app/components/orders/PayNowButton";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiDownload, apiGet } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

function OrderStatusBadge({ status }) {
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

/**
 * Authenticated binary download: fetches the file bytes through the
 * JWT-authenticated API (never an unauthenticated direct link),
 * then saves them under the server-provided Content-Disposition
 * filename via a temporary object URL.
 */
function DownloadItemButton({ orderId, item, isDownloading, onDownload }) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={isDownloading}
      onClick={() => onDownload(orderId, item)}
      aria-label={`Download ${item.name || "product"}`}
      className="h-9 rounded-full px-4 font-bold shadow-sm"
    >
      {isDownloading ? (
        <>
          <Loader2 className="animate-spin" aria-hidden="true" />
          Downloading…
        </>
      ) : (
        <>
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </>
      )}
    </Button>
  );
}

export default function BuyerOrdersPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, orders: null, error: null });

  const requestKey = `buyer-orders#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.orders === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/orders", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            orders: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            orders: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load your orders.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  const refresh = () => setNonce((n) => n + 1);

  const [downloadingKey, setDownloadingKey] = useState(null);

  const handleDownload = async (orderId, item) => {
    const key = `${orderId}:${item.productId}`;
    if (downloadingKey) return;
    setDownloadingKey(key);
    try {
      const { blob, filename } = await apiDownload(
        `/orders/${orderId}/download/${item.productId}`
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(`Downloading ${filename}`);
    } catch (err) {
      toast.error(
        err?.message || "Could not download this file. Please try again."
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const shell = (children) => (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title="Your orders"
        description="Orders you have placed, with the prices snapshotted at checkout."
      />
      {children}
    </section>
  );

  if (isInitialLoading) {
    return shell(
      <div className="mt-8">
        <ListSkeleton rows={3} />
      </div>
    );
  }

  if (result.error && isCurrent) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={TriangleAlert}
          title="Couldn't load your orders"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fbuyer%2Forders">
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

  const orders = result.orders;

  if (!orders || orders.length === 0) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="When you place an order, it will appear here with its itemized prices. Checkout opens in a later phase."
        >
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href="/dashboard/buyer/cart">View your cart</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  return shell(
    <div
      aria-busy={!isCurrent}
      className={cn("mt-8 space-y-4", !isCurrent && "opacity-60 transition-opacity")}
    >
      {orders.map((order) => (
        <article
          key={order.id}
          className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold tracking-tight text-ink">
                Order from {formatDate(order.createdAt)}
              </h2>
              <p className="mt-0.5 text-sm text-ink/55">
                {(order.items || []).length}{" "}
                {(order.items || []).length === 1 ? "item" : "items"} ·
                Total {formatPrice(order.totalAmount)}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <ul className="mt-4 divide-y divide-ink/8 border-t border-ink/8">
            {(order.items || []).map((item) => (
              <li
                key={item.productId}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink">
                    {item.name || "Product"}
                  </span>
                  <span className="block text-xs text-ink/55">
                    by {item.sellerName || "Unknown seller"}
                  </span>
                </span>
                <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="inline-flex flex-wrap items-baseline gap-x-2">
                    <span className="font-bold text-ink">
                      {formatPrice(item.unitPrice)}
                    </span>
                    {item.discountPrice != null &&
                      item.discountPrice < item.regularPrice && (
                        <span className="text-sm font-medium text-ink/40 line-through">
                          {formatPrice(item.regularPrice)}
                        </span>
                      )}
                  </span>
                  {order.status === "paid" && (
                    <DownloadItemButton
                      orderId={order.id}
                      item={item}
                      isDownloading={
                        downloadingKey === `${order.id}:${item.productId}`
                      }
                      onDownload={handleDownload}
                    />
                  )}
                </span>
              </li>
            ))}
          </ul>

          {order.status === "pending_payment" && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3">
              <p className="max-w-md text-sm leading-relaxed text-amber-900">
                Awaiting payment — this order is <strong>not paid</strong>{' '}
                yet. Complete it securely with Stripe to confirm your order.
                {order.payment?.lastPaymentError && (
                  <>
                    {" "}
                    <Link
                      href={`/dashboard/buyer/orders/${order.id}/failed`}
                      className="font-bold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                    >
                      View payment failure details
                    </Link>
                  </>
                )}
              </p>
              <PayNowButton orderId={order.id} />
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
