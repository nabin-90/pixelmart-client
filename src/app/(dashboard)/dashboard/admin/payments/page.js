"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, RotateCcw, Search, TriangleAlert, X } from "lucide-react";

import AdminPaymentDetailsDialog from "@/app/components/admin/AdminPaymentDetailsDialog";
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

function TransactionIdCell({ transactionId }) {
  if (!transactionId) {
    return (
      <span className="text-sm font-medium text-ink/45 italic">
        Not available
      </span>
    );
  }
  return (
    <span className="font-mono text-xs break-all text-ink/70">
      {transactionId}
    </span>
  );
}

export default function AdminPaymentsPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, payments: null, error: null });

  const query = (() => {
    const params = new URLSearchParams();
    if (appliedSearch.trim()) params.set("search", appliedSearch.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  })();

  const requestKey = `admin-payments${query}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.payments === null;
  const hasActiveFilters = Boolean(appliedSearch.trim() || statusFilter !== "all");

  const [detailsTarget, setDetailsTarget] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/admin/payments${query}`, { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            payments: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            payments: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load payments.",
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

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("all");
  };

  const filterControls = (
    <div className="mt-6 flex flex-wrap items-end gap-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedSearch(searchInput);
        }}
        className="min-w-56 flex-1 sm:max-w-sm"
      >
        <label htmlFor="admin-payment-search" className="sr-only">
          Search by transaction ID
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40"
            aria-hidden="true"
          />
          <Input
            id="admin-payment-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by transaction ID…"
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
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by payment status">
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
        title="Payments"
        description="Verified Stripe transactions beside orders still awaiting payment. Unpaid orders show no transaction ID — IDs are only ever recorded by the verified webhook."
      />
      {filterControls}
      {children}
      {detailsTarget && (
        <AdminPaymentDetailsDialog
          payment={detailsTarget}
          onClose={() => setDetailsTarget(null)}
        />
      )}
    </section>
  );

  if (result.error && isCurrent) {
    return shell(
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={TriangleAlert}
          title="Couldn't load payments"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fadmin%2Fpayments">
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

  const payments = result.payments;

  if (isInitialLoading) {
    return shell(
      <div className="mt-6">
        <ListSkeleton rows={5} />
      </div>
    );
  }

  if (!payments || payments.length === 0) {
    return shell(
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={Search}
          title={hasActiveFilters ? "No matching payments" : "No payments yet"}
          description={
            hasActiveFilters
              ? "No payments match this search and status filter."
              : "Checkout activity and verified transactions will appear here."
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
      <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
              <th scope="col" className="px-5 py-3.5">Transaction ID</th>
              <th scope="col" className="px-5 py-3.5">Order ID</th>
              <th scope="col" className="px-5 py-3.5">Buyer</th>
              <th scope="col" className="px-5 py-3.5">Gateway</th>
              <th scope="col" className="px-5 py-3.5">Amount</th>
              <th scope="col" className="px-5 py-3.5">Status</th>
              <th scope="col" className="px-5 py-3.5">Validation date</th>
              <th scope="col" className="px-5 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.orderId} className="border-b border-ink/8 last:border-0">
                <td className="max-w-44 px-5 py-3.5">
                  <TransactionIdCell transactionId={payment.transactionId} />
                </td>
                <td className="max-w-36 px-5 py-3.5 font-mono text-xs break-all text-ink/70">
                  {payment.orderId}
                </td>
                <td className="px-5 py-3.5">
                  <span className="block max-w-44 truncate font-bold text-ink">
                    {payment.buyer?.name || "Unknown buyer"}
                  </span>
                  <span className="block max-w-44 truncate text-xs text-ink/55">
                    {payment.buyer?.email || "No email"}
                  </span>
                </td>
                <td className="px-5 py-3.5 capitalize text-ink/70">
                  {payment.gateway || "—"}
                </td>
                <td className="px-5 py-3.5 font-bold whitespace-nowrap text-ink">
                  {formatPrice(payment.amount)}
                </td>
                <td className="px-5 py-3.5">
                  <OrderStatusBadge status={payment.paymentStatus} />
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                  {payment.validationDate
                    ? formatDate(payment.validationDate)
                    : "Not verified"}
                </td>
                <td className="px-5 py-3.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setDetailsTarget(payment)}
                    className="h-9 rounded-full px-3.5 font-semibold"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Details
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 lg:hidden">
        {payments.map((payment) => (
          <article
            key={payment.orderId}
            className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate font-bold text-ink">
                  {payment.buyer?.name || "Unknown buyer"}
                </span>
                <span className="block text-xs text-ink/55">
                  {payment.buyer?.email || "No email"}
                </span>
              </span>
              <OrderStatusBadge status={payment.paymentStatus} />
            </div>
            <div className="mt-3 space-y-1.5 border-t border-ink/8 pt-3 text-sm">
              <p>
                <span className="font-bold tracking-wide text-ink/45 uppercase text-xs">
                  Transaction{" "}
                </span>
                <TransactionIdCell transactionId={payment.transactionId} />
              </p>
              <p className="text-ink/70">
                {formatPrice(payment.amount)} via {payment.gateway || "—"} ·{" "}
                {payment.validationDate
                  ? formatDate(payment.validationDate)
                  : "Not verified"}
              </p>
            </div>
            <div className="mt-3">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDetailsTarget(payment)}
                className="h-9 rounded-full px-3.5 font-semibold"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                View details
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
