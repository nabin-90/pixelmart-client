"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, RotateCcw, Search, TriangleAlert, X } from "lucide-react";

import AdminOrderDetailsDialog from "@/app/components/admin/AdminOrderDetailsDialog";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import OrderStatusBadge from "@/app/components/dashboard/OrderStatusBadge";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending_payment", label: "Awaiting payment" },
];

export default function AdminOrdersPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, orders: null, error: null });

  const query = (() => {
    const params = new URLSearchParams();
    if (appliedSearch.trim()) params.set("search", appliedSearch.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  })();

  const requestKey = `admin-orders${query}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.orders === null;
  const hasActiveFilters = Boolean(appliedSearch.trim() || statusFilter !== "all");

  const [detailsOrder, setDetailsOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/admin/orders${query}`, { auth: true, signal: controller.signal })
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
              message: err?.message || "Could not load orders.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey, query]);

  const refresh = () => setNonce((n) => n + 1);

  const applySearch = (event) => {
    event.preventDefault();
    setAppliedSearch(searchInput);
  };

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("all");
  };

  const openDetails = async (orderId) => {
    setDetailsOrder(null);
    setDetailsLoading(true);
    setDetailsError("");
    try {
      const data = await apiGet(`/admin/orders/${orderId}`, { auth: true });
      setDetailsOrder(data);
    } catch (err) {
      setDetailsError(err?.message || "Could not load order details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const identityLines = (order) => (
    <div className="min-w-0">
      <span className="block max-w-56 truncate font-bold text-ink">
        {order.buyer?.name || "Unknown buyer"}
      </span>
      <span className="block max-w-56 truncate text-xs text-ink/55">
        {order.buyer?.email || "No email"}
      </span>
    </div>
  );

  const filterControls = (
    <div className="mt-6 flex flex-wrap items-end gap-3">
      <form onSubmit={applySearch} className="min-w-56 flex-1 sm:max-w-sm">
        <label htmlFor="admin-order-search" className="sr-only">
          Search by order ID or buyer email
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40"
            aria-hidden="true"
          />
          <Input
            id="admin-order-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by order ID or buyer email…"
            className="h-11 rounded-full bg-white pr-10 pl-10 shadow-sm"
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchInput("");
                setAppliedSearch("");
              }}
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
      <Button
        type="button"
        onClick={() => setAppliedSearch(searchInput)}
        className="h-11 rounded-full px-6 font-bold"
      >
        Search
      </Button>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={statusFilter === filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={cn(
              "h-10 rounded-full px-4.5 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none",
              statusFilter === filter.value
                ? "bg-ink text-paper shadow-sm"
                : "border border-ink/15 bg-white text-ink/65 hover:border-ink/30 hover:text-ink"
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-10 rounded-full px-4 font-semibold text-primary hover:text-primary"
        >
          Clear filters
        </Button>
      )}
    </div>
  );

  const shell = (children) => (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Admin dashboard"
        title="Orders"
        description="All marketplace orders with buyer and product summaries. Read-only — orders are paid only through verified Stripe webhooks."
      />
      {filterControls}
      {children}
      {(detailsLoading || detailsOrder) && (
        <AdminOrderDetailsDialog
          order={detailsOrder}
          isLoading={detailsLoading}
          onClose={() => {
            setDetailsOrder(null);
            setDetailsLoading(false);
          }}
        />
      )}
      {detailsError && !detailsLoading && !detailsOrder && (
        <div
          role="alert"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
          onClick={() => setDetailsError("")}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="admin-order-details-error-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <TriangleAlert className="mx-auto h-8 w-8 text-red-600" aria-hidden="true" />
            <h2 id="admin-order-details-error-title" className="mt-3 text-lg font-extrabold text-ink">
              Couldn&apos;t load order details
            </h2>
            <p className="mt-1 text-sm text-ink/60">{detailsError}</p>
            <Button
              type="button"
              autoFocus
              onClick={() => setDetailsError("")}
              className="mt-5 h-10 rounded-full px-6 font-bold"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </section>
  );

  if (result.error && isCurrent) {
    return shell(
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={TriangleAlert}
          title="Couldn't load orders"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fadmin%2Forders">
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

  if (isInitialLoading) {
    return shell(
      <div className="mt-6">
        <ListSkeleton rows={5} />
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return shell(
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={Search}
          title={hasActiveFilters ? "No matching orders" : "No orders yet"}
          description={
            hasActiveFilters
              ? "No orders match this search and status filter."
              : "Orders will appear here once buyers check out."
          }
        >
          {hasActiveFilters && (
            <Button
              type="button"
              onClick={clearFilters}
              className="h-11 rounded-full px-6 font-bold"
            >
              Clear filters
            </Button>
          )}
        </EmptyState>
      </div>
    );
  }

  return shell(
    <div
      aria-busy={!isCurrent}
      className={cn("mt-6", !isCurrent && "opacity-60 transition-opacity")}
    >
      <div className="hidden overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
              <th scope="col" className="px-5 py-3.5">Order ID</th>
              <th scope="col" className="px-5 py-3.5">Buyer</th>
              <th scope="col" className="px-5 py-3.5">Products</th>
              <th scope="col" className="px-5 py-3.5">Total</th>
              <th scope="col" className="px-5 py-3.5">Status</th>
              <th scope="col" className="px-5 py-3.5">Order date</th>
              <th scope="col" className="px-5 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-ink/8 last:border-0">
                <td className="max-w-36 px-5 py-3.5 font-mono text-xs break-all text-ink/70">
                  {order.id}
                </td>
                <td className="px-5 py-3.5">{identityLines(order)}</td>
                <td className="px-5 py-3.5">
                  <span className="line-clamp-2 max-w-64 text-ink/75">
                    {(order.items || []).map((i) => i.name || "Product").join(", ")}
                  </span>
                </td>
                <td className="px-5 py-3.5 font-bold whitespace-nowrap text-ink">
                  {formatPrice(order.totalAmount)}
                </td>
                <td className="px-5 py-3.5">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openDetails(order.id)}
                    className="h-9 rounded-full px-3.5 font-semibold"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    View details
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 lg:hidden">
        {orders.map((order) => (
          <article
            key={order.id}
            className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              {identityLines(order)}
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-ink/70">
              {(order.items || []).map((i) => i.name || "Product").join(", ")}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
              <span className="text-sm font-bold text-ink">
                {formatPrice(order.totalAmount)}
                <span className="ml-2 font-medium text-ink/50">
                  {formatDate(order.createdAt)}
                </span>
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openDetails(order.id)}
                className="h-9 rounded-full px-3.5 font-semibold"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                View details
              </Button>
            </div>
            <p className="mt-2 truncate font-mono text-[11px] text-ink/40">
              {order.id}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
