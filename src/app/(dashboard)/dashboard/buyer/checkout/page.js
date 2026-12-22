"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  Clock,
  Loader2,
  Package,
  RotateCcw,
  ShoppingCart,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import PayNowButton from "@/app/components/orders/PayNowButton";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet, apiPost } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

function PriceLines({ product }) {
  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice < product.regularPrice;
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className="font-bold text-ink">{formatPrice(product.finalPrice)}</span>
      {hasDiscount && (
        <span className="text-sm font-medium text-ink/40 line-through">
          {formatPrice(product.regularPrice)}
        </span>
      )}
    </span>
  );
}

function AvailabilityBadge({ available }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ring-1",
        available
          ? "bg-lime-pop/50 text-ink ring-lime-pop"
          : "bg-red-100 text-red-700 ring-red-600/25"
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {available ? "Available" : "Unavailable"}
    </span>
  );
}

/**
 * One idempotency key per checkout page session, generated lazily
 * on the first Place Order attempt (event handlers may use impure
 * functions; render may not). The same key is reused for every
 * retry (including after ambiguous network failures) so the server
 * can replay the existing order instead of creating a duplicate; a
 * successful order ends the session's attempts, and leaving/back
 * re-mounts with a fresh key.
 */
function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `checkout-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function BuyerCheckoutPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (idempotencyKeyRef.current === null) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }
    return idempotencyKeyRef.current;
  };

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, cart: null, error: null });
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [placeError, setPlaceError] = useState("");

  const requestKey = `buyer-checkout-cart#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.cart === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/cart", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            cart: {
              items: Array.isArray(data?.items) ? data.items : [],
              totalAmount: Number(data?.totalAmount) || 0,
              itemCount: data?.itemCount ?? data?.items?.length ?? 0,
              availableItemCount: data?.availableItemCount ?? 0,
            },
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            cart: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load your cart.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  const refreshCart = () => setNonce((n) => n + 1);

  const shell = (children) => (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/dashboard/buyer/cart"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-brand-dark focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none rounded"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to cart
      </Link>
      <div className="mt-5">
        <OverviewHeader
          eyebrow="Buyer dashboard"
          title="Checkout"
          description="Review your cart items at current server prices, then place your order."
        />
      </div>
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
          title="Couldn't load your cart"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fbuyer%2Fcheckout">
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
              onClick={refreshCart}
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

  if (placedOrder) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime-pop/60 text-ink">
            <Check className="h-8 w-8" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
            Order placed
          </h2>
          {placedOrder.status === "paid" ? (
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/65">
              <strong className="font-bold text-ink">
                Payment confirmed — this order is paid.
              </strong>{" "}
              Thank you! Your order details are below and in Your Orders.
            </p>
          ) : (
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/65">
              <strong className="font-bold text-ink">
                Awaiting payment — not paid yet.
              </strong>{" "}
              This order is reserved at the prices below. Use Pay now to
              complete it securely with Stripe.
            </p>
          )}
        </div>

        <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-ink/8 pt-5 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Order ID
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold break-all text-ink">
              {placedOrder.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Placed
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatDate(placedOrder.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Status
            </dt>
            <dd className="mt-1">
              {placedOrder.status === "paid" ? (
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
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Total
            </dt>
            <dd className="mt-1 text-lg font-extrabold text-ink">
              {formatPrice(placedOrder.totalAmount)}
            </dd>
          </div>
        </dl>

        <ul className="mt-5 divide-y divide-ink/8 border-t border-ink/8">
          {(placedOrder.items || []).map((item) => (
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
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {placedOrder.status === "pending_payment" && (
            <PayNowButton orderId={placedOrder.id} />
          )}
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

  const cart = result.cart;

  if (!cart || cart.items.length === 0) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add products from the marketplace before checking out."
        >
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href="/products">Explore Products</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const hasUnavailable = cart.items.some((item) => !item.available);

  const handlePlaceOrder = async () => {
    if (isPlacingOrder || hasUnavailable) return;
    setPlaceError("");
    setIsPlacingOrder(true);
    try {
      const order = await apiPost(
        "/checkout",
        { idempotencyKey: getIdempotencyKey() },
        { auth: true }
      );
      // The server cleared the cart in the same transaction; we only
      // swap this view to the confirmation after that success.
      setPlacedOrder(order);
      toast.success("Order placed — awaiting payment.");
    } catch (err) {
      const message =
        err?.message || "Could not place your order. Please try again.";
      setPlaceError(message);
      toast.error(message);
      // Availability/empty conflicts mean local cart state is stale —
      // refetch so the review reflects the server truth. The same
      // idempotency key is reused on retry, so a request that
      // actually reached the server replays its order safely.
      if (err?.status === 409 || err?.status === 400) refreshCart();
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return shell(
    <>
      {hasUnavailable && (
        <div
          role="alert"
          className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-red-600/25 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <TriangleAlert className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span className="flex-1">
            Some items are no longer available. Remove them in your cart to
            continue to checkout.
          </span>
          <Button
            asChild
            variant="outline"
            className="h-9 rounded-full bg-white px-4 text-xs font-bold"
          >
            <Link href="/dashboard/buyer/cart">Back to cart</Link>
          </Button>
        </div>
      )}

      <div
        aria-busy={!isCurrent}
        className={cn("mt-8", !isCurrent && "opacity-60 transition-opacity")}
      >
        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
          <ul className="divide-y divide-ink/8">
            {cart.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-4 p-4 sm:p-5"
              >
                {item.product?.thumbnail ? (
                  <span className="relative h-14 w-18 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={item.product.thumbnail}
                      alt=""
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span className="flex h-14 w-18 shrink-0 items-center justify-center rounded-xl bg-sand text-ink/40">
                    <Package className="h-6 w-6" aria-hidden="true" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-ink">
                    {item.available && item.product
                      ? item.product.name
                      : "Unavailable product"}
                  </span>
                  <span className="block truncate text-xs text-ink/55">
                    {item.available && item.product
                      ? `by ${item.product.sellerName}`
                      : "No longer available for purchase"}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  {item.available && item.product ? (
                    <PriceLines product={item.product} />
                  ) : (
                    <span className="text-ink/40">—</span>
                  )}
                </span>
                <AvailabilityBadge available={item.available} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
        {placeError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{placeError}</span>
          </div>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-medium text-ink/60">
            {cart.availableItemCount} of {cart.itemCount}{" "}
            {cart.itemCount === 1 ? "item" : "items"} available
          </p>
          <p className="text-lg font-extrabold text-ink">
            Total{" "}
            <span className="ml-1">{formatPrice(cart.totalAmount)}</span>
          </p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink/55">
          Prices are rechecked by the server when you place the order.
          Placing it reserves the items as awaiting payment — no payment is
          taken today.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={handlePlaceOrder}
            disabled={isPlacingOrder || hasUnavailable}
            title={
              hasUnavailable
                ? "Remove unavailable items in your cart first"
                : undefined
            }
            className="h-12 rounded-full px-8 text-base font-bold shadow-md"
          >
            {isPlacingOrder ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Placing order…
              </>
            ) : (
              "Place order"
            )}
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-11 rounded-full px-5 font-semibold"
          >
            <Link href="/dashboard/buyer/cart">Back to cart</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
