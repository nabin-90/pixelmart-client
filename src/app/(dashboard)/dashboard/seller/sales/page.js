"use client";

import { useEffect, useState } from "react";
import { Receipt, RotateCcw, TriangleAlert } from "lucide-react";

import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function SellerSalesPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, sales: null, error: null });
  const requestKey = `seller-sales#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.sales === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/seller/sales", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            sales: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            sales: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load your sales.",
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

  const shell = (children) => (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Seller dashboard"
        title="Sales"
        description="Every verified paid sale item for your products, with gross, commission and net earnings from the charged snapshot prices."
      />
      {children}
    </section>
  );

  if (isInitialLoading) {
    return shell(
      <div className="mt-8">
        <ListSkeleton rows={5} />
      </div>
    );
  }

  if (result.error && isCurrent) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={TriangleAlert}
          title="Couldn't load your sales"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fseller%2Fsales">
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

  const sales = result.sales;

  if (!sales || sales.length === 0) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={Receipt}
          title="No sales yet"
          description="When buyers purchase your products and payment is verified, each sale will appear here with its gross, commission and net earnings."
        >
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href="/dashboard/seller/products">View your products</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  return shell(
    <div
      aria-busy={!isCurrent}
      className={cn("mt-8", !isCurrent && "opacity-60 transition-opacity")}
    >
      <p className="text-sm font-semibold text-ink/55">
        {sales.length} {sales.length === 1 ? "sale" : "sales"} · amounts are
        server-calculated from paid order snapshots (10% commission, 90% net).
      </p>

      <div className="mt-4 hidden overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
              <th scope="col" className="px-5 py-3.5">Order</th>
              <th scope="col" className="px-5 py-3.5">Product</th>
              <th scope="col" className="px-5 py-3.5">Purchase date</th>
              <th scope="col" className="px-5 py-3.5">Qty</th>
              <th scope="col" className="px-5 py-3.5">Gross sale</th>
              <th scope="col" className="px-5 py-3.5">Commission (10%)</th>
              <th scope="col" className="px-5 py-3.5">Net earnings</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale, index) => (
              <tr key={`${sale.orderId}-${sale.productId}-${index}`} className="border-b border-ink/8 last:border-0">
                <td className="max-w-40 px-5 py-3.5 font-mono text-xs break-all text-ink/70">
                  {sale.orderId}
                </td>
                <td className="px-5 py-3.5 font-bold text-ink">
                  {sale.productName || "Product"}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                  {formatDate(sale.purchaseDate)}
                </td>
                <td className="px-5 py-3.5 text-ink/70">{sale.quantity}</td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink">
                  {formatPrice(sale.grossSale)}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                  {formatPrice(sale.commission)}
                </td>
                <td className="px-5 py-3.5 font-bold whitespace-nowrap text-ink">
                  {formatPrice(sale.netEarnings)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 space-y-3 lg:hidden">
        {sales.map((sale, index) => (
          <article
            key={`${sale.orderId}-${sale.productId}-${index}`}
            className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate font-bold text-ink">
                  {sale.productName || "Product"}
                </span>
                <span className="block text-xs text-ink/55">
                  {formatDate(sale.purchaseDate)} · qty {sale.quantity}
                </span>
              </span>
              <span className="shrink-0 font-bold text-ink">
                {formatPrice(sale.netEarnings)}
                <span className="block text-right text-xs font-medium text-ink/50">
                  net
                </span>
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ink/8 pt-3 text-sm">
              <span>
                <span className="block text-xs font-bold tracking-wide text-ink/45 uppercase">
                  Gross
                </span>
                <span className="font-semibold text-ink">
                  {formatPrice(sale.grossSale)}
                </span>
              </span>
              <span>
                <span className="block text-xs font-bold tracking-wide text-ink/45 uppercase">
                  Commission
                </span>
                <span className="font-semibold text-ink/70">
                  {formatPrice(sale.commission)}
                </span>
              </span>
            </div>
            <p className="mt-2 truncate font-mono text-[11px] text-ink/40">
              Order {sale.orderId}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
