"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Archive, Check, Loader2, RotateCcw, TriangleAlert, XCircle } from "lucide-react";
import { toast } from "sonner";

import ConfirmArchiveDialog from "@/app/components/products/ConfirmArchiveDialog";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import ProductStatusBadge from "@/app/components/products/ProductStatusBadge";
import { Button } from "@/app/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

export default function AdminProductsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, products: null, error: null });

  const [actingId, setActingId] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");

  const requestKey = `${statusFilter}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading =
    !isCurrent && result.products === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const path =
      statusFilter === "all"
        ? "/admin/products"
        : `/admin/products?status=${encodeURIComponent(statusFilter)}`;
    apiGet(path, { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, products: Array.isArray(data) ? data : [], error: null });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            products: null,
            error: { status: err?.status ?? 0, message: err?.message || "Could not load products." },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey, statusFilter]);

  const refresh = () => setNonce((n) => n + 1);

  const runAction = async (product, action, successMessage) => {
    if (actingId) return false;

    setActingId(product.id);

    try {
      await action();
      toast.success(successMessage);
      refresh();
      return true;
    } catch (err) {
      toast.error(err?.message || "Action failed. Please try again.");
      return false;
    } finally {
      setActingId(null);
    }
  };

  const handleApprove = (product) =>
    runAction(
      product,
      () => apiPatch(`/admin/products/${product.id}/approve`, {}, { auth: true }),
      `“${product.name}” approved.`
    );

  const handleArchive = async () => {
    if (!archiveTarget) return;

    const succeeded = await runAction(
      archiveTarget,
      () =>
        apiPatch(
          `/admin/products/${archiveTarget.id}/archive`,
          {},
          { auth: true }
        ),
      `“${archiveTarget.name}” archived.`
    );

    if (succeeded) {
      setArchiveTarget(null);
    }
  };

  const openReject = (product) => {
    setRejectTarget(product);
    setRejectReason("");
    setRejectError("");
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;

    if (!rejectReason.trim()) {
      setRejectError("A rejection reason is required.");
      return;
    }

    const target = rejectTarget;

    const succeeded = await runAction(
      target,
      () =>
        apiPatch(
          `/admin/products/${target.id}/reject`,
          { reason: rejectReason.trim() },
          { auth: true }
        ),
      `“${target.name}” rejected.`
    );

    if (!succeeded) return;

    setRejectTarget(null);
    setRejectReason("");
  };

  const renderActions = (product) => (
    <div className="flex flex-wrap items-center gap-1.5">
      {product.status === "pending" && (
        <>
          <Button
            type="button"
            size="sm"
            disabled={actingId === product.id}
            onClick={() => handleApprove(product)}
            className="h-9 rounded-full px-3.5 font-bold"
          >
            {actingId === product.id ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            Approve
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={actingId === product.id}
            onClick={() => openReject(product)}
            className="h-9 rounded-full px-3.5 font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Reject
          </Button>
        </>
      )}
      {product.status !== "archived" && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={actingId === product.id}
          onClick={() => setArchiveTarget(product)}
          className="h-9 rounded-full px-3.5 font-semibold text-ink/60 hover:text-ink"
        >
          <Archive className="h-4 w-4" aria-hidden="true" />
          Archive
        </Button>
      )}
    </div>
  );

  const identityLines = (product) => (
    <div className="flex items-center gap-3">
      <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-sand">
        <Image src={product.thumbnail} alt="" fill sizes="56px" className="object-cover" />
      </span>
      <span className="min-w-0">
        <span className="block max-w-56 truncate font-bold text-ink">{product.name}</span>
        <span className="block text-xs text-ink/55">
          by {product.sellerName} · {product.categoryName}
        </span>
        {product.rejectionReason && (
          <span className="mt-0.5 block max-w-64 text-xs font-medium text-red-700">
            Reason: {product.rejectionReason}
          </span>
        )}
      </span>
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">Product Moderation</h1>
      <p className="mt-1.5 text-[15px] text-ink/60">
        Review submissions and manage marketplace visibility.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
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

      <div className="mt-6">
        {isInitialLoading ? (
          <ListSkeleton rows={5} />
        ) : result.error && isCurrent ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load products"
              description={result.error.message}
            >
              <Button type="button" onClick={refresh} className="h-11 rounded-full px-6 font-bold">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Try again
              </Button>
            </EmptyState>
          </div>
        ) : result.products && result.products.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={Check}
              title="No products here"
              description={
                statusFilter === "all"
                  ? "Nothing has been submitted yet."
                  : `No products with status “${statusFilter}”.`
              }
            />
          </div>
        ) : (
          <div aria-busy={!isCurrent} className={!isCurrent ? "opacity-60 transition-opacity" : ""}>
            <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
                    <th scope="col" className="px-5 py-3.5">Product</th>
                    <th scope="col" className="px-5 py-3.5">Price</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Submitted</th>
                    <th scope="col" className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {result.products.map((product) => (
                    <tr key={product.id} className="border-b border-ink/8 last:border-0">
                      <td className="px-5 py-3.5">{identityLines(product)}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-bold text-ink">{formatPrice(product.finalPrice)}</span>
                        {product.discountPrice != null &&
                          product.discountPrice < product.regularPrice && (
                            <span className="ml-2 text-ink/40 line-through">
                              {formatPrice(product.regularPrice)}
                            </span>
                          )}
                      </td>
                      <td className="px-5 py-3.5"><ProductStatusBadge status={product.status} /></td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">{formatDate(product.createdAt)}</td>
                      <td className="px-5 py-3.5">{renderActions(product)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 lg:hidden">
              {result.products.map((product) => (
                <article key={product.id} className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    {identityLines(product)}
                    <ProductStatusBadge status={product.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
                    <span className="text-sm font-bold text-ink">
                      {formatPrice(product.finalPrice)}
                      <span className="ml-2 font-medium text-ink/50">{formatDate(product.createdAt)}</span>
                    </span>
                    {renderActions(product)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmArchiveDialog
        open={Boolean(archiveTarget)}
        productName={archiveTarget?.name || ""}
        isPending={actingId != null && archiveTarget?.id === actingId}
        onConfirm={handleArchive}
        onCancel={() => setArchiveTarget(null)}
      />

      {rejectTarget && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
          onClick={() => {
            if (!actingId) setRejectTarget(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reject-title"
            aria-describedby="reject-description"
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
              <XCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 id="reject-title" className="mt-4 text-xl font-extrabold tracking-tight text-ink">
              Reject this product?
            </h2>
            <p id="reject-description" className="mt-2 text-[15px] leading-relaxed text-ink/65">
              <strong className="font-bold text-ink">{rejectTarget.name}</strong> by{" "}
              {rejectTarget.sellerName}. The seller will see this reason — it
              is required.
            </p>
            <div className="mt-5">
              <label htmlFor="reject-reason" className="mb-1.5 block text-sm font-semibold text-ink">
                Rejection reason
              </label>
              <textarea
                id="reject-reason"
                rows={4}
                autoFocus
                value={rejectReason}
                disabled={actingId === rejectTarget.id}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  setRejectError("");
                }}
                placeholder="Explain what the seller should fix…"
                aria-invalid={Boolean(rejectError)}
                className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:opacity-50 md:text-sm"
              />
              {rejectError && (
                <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                  {rejectError}
                </p>
              )}
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={actingId === rejectTarget.id}
                onClick={() => setRejectTarget(null)}
                className="h-11 rounded-full px-6 font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={actingId === rejectTarget.id || !rejectReason.trim()}
                onClick={handleConfirmReject}
                className="h-11 rounded-full bg-destructive px-6 font-semibold text-white shadow-sm hover:bg-destructive/90"
              >
                {actingId === rejectTarget.id ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    Rejecting…
                  </>
                ) : (
                  "Reject Product"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
