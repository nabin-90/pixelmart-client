"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Loader2,
  Package,
  RotateCcw,
  ShoppingCart,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiDelete, apiGet } from "@/lib/api-client";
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

export default function BuyerCartPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, cart: null, error: null });
  const [removingId, setRemovingId] = useState(null);

  const requestKey = `buyer-cart#${nonce}`;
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

  const refresh = () => setNonce((n) => n + 1);

  const handleRemove = async (item) => {
    if (removingId) return;
    setRemovingId(item.productId);
    try {
      await apiDelete(`/cart/items/${item.productId}`, { auth: true });
      toast.success("Removed from your cart.");
      refresh();
    } catch (err) {
      toast.error(err?.message || "Could not remove this item.");
      if (err?.status === 404) refresh();
    } finally {
      setRemovingId(null);
    }
  };

  const shell = (children) => (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title="Your cart"
        description="Items you plan to buy. Prices and availability are always rechecked live by the server."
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
          title="Couldn't load your cart"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fbuyer%2Fcart">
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

  const cart = result.cart;

  if (!cart || cart.items.length === 0) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Browse approved templates, UI kits, code, graphics and ebooks to add your first product."
        >
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href="/products">Explore Products</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const renderItemIdentity = (item) => (
    <div className="flex min-w-0 items-center gap-3">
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
      <span className="min-w-0">
        {item.available && item.product ? (
          <Link
            href={`/products/${item.productId}`}
            className="block max-w-56 truncate font-bold text-ink transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none rounded"
          >
            {item.product.name}
          </Link>
        ) : (
          <span className="block max-w-56 truncate font-bold text-ink/60">
            Unavailable product
          </span>
        )}
        <span className="block truncate text-xs text-ink/55">
          {item.available
            ? `by ${item.product.sellerName} · Added ${formatDate(item.addedAt)}`
            : `Added ${formatDate(item.addedAt)} — no longer available`}
        </span>
      </span>
    </div>
  );

  const renderRemove = (item) => (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={removingId === item.productId}
      onClick={() => handleRemove(item)}
      aria-label={
        item.product
          ? `Remove ${item.product.name} from cart`
          : "Remove item from cart"
      }
      className="h-9 rounded-full px-3.5 font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
    >
      {removingId === item.productId ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      )}
      Remove
    </Button>
  );

  return shell(
    <>
      <div
        aria-busy={!isCurrent}
        className={cn("mt-8", !isCurrent && "opacity-60 transition-opacity")}
      >
        <div className="hidden overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
                <th scope="col" className="px-5 py-3.5">Product</th>
                <th scope="col" className="px-5 py-3.5">Price</th>
                <th scope="col" className="px-5 py-3.5">Availability</th>
                <th scope="col" className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <tr key={item.productId} className="border-b border-ink/8 last:border-0">
                  <td className="px-5 py-3.5">{renderItemIdentity(item)}</td>
                  <td className="px-5 py-3.5">
                    {item.available && item.product ? (
                      <PriceLines product={item.product} />
                    ) : (
                      <span className="text-ink/40">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <AvailabilityBadge available={item.available} />
                  </td>
                  <td className="px-5 py-3.5">{renderRemove(item)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 lg:hidden">
          {cart.items.map((item) => (
            <article
              key={item.productId}
              className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                {renderItemIdentity(item)}
                <AvailabilityBadge available={item.available} />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
                <span>
                  {item.available && item.product ? (
                    <PriceLines product={item.product} />
                  ) : (
                    <span className="text-sm text-ink/45">
                      No longer available
                    </span>
                  )}
                </span>
                {renderRemove(item)}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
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
          Total covers available items only, at current server prices.
          Checkout reserves your order as awaiting payment — no payment is
          taken today.
        </p>
        {cart.availableItemCount === cart.itemCount &&
        cart.itemCount > 0 ? (
          <div className="mt-5">
            <Button
              asChild
              className="h-12 rounded-full px-8 text-base font-bold shadow-md"
            >
              <Link href="/dashboard/buyer/checkout">
                Proceed to checkout
              </Link>
            </Button>
          </div>
        ) : (
          <p className="mt-4 text-sm font-medium text-red-700">
            Remove unavailable items above to continue to checkout.
          </p>
        )}
      </div>
    </>
  );
}
