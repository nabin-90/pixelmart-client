"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Eye, RotateCcw, ShieldOff, Star, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import RemoveReviewDialog from "@/app/components/reviews/RemoveReviewDialog";
import ReviewDetailsDialog, {
  ReviewStatusBadge,
} from "@/app/components/reviews/ReviewDetailsDialog";
import StarsRating from "@/app/components/reviews/StarsRating";
import UserAvatar from "@/app/components/dashboard/UserAvatar";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet, apiPatch } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "removed", label: "Removed" },
];

const RATING_OPTIONS = [
  { value: "", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

const selectClassName =
  "h-12 w-full appearance-none rounded-xl border border-ink/15 bg-white px-4 pr-10 shadow-none outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/25";

function FilterField({ id, label, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function SelectShell({ id, value, onChange, children }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClassName}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 h-4.5 w-4.5 -translate-y-1/2 text-ink/45"
        aria-hidden="true"
      />
    </div>
  );
}

function identityLines(review) {
  const product = review.product || {};
  return (
    <div className="flex items-center gap-3">
      <span className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-sand">
        {product.thumbnail ? (
          <Image src={product.thumbnail} alt="" fill sizes="56px" className="object-cover" />
        ) : null}
      </span>
      <span className="min-w-0">
        <span className="block max-w-56 truncate font-bold text-ink">
          {product.name || "Product"}
        </span>
        <span className="block text-xs text-ink/55">
          by {product.sellerName || "Unknown seller"} · {product.categoryName || ""}
        </span>
      </span>
    </div>
  );
}

function reviewerLines(review) {
  return (
    <div className="flex items-center gap-2.5">
      <UserAvatar user={review.reviewer || {}} size="sm" />
      <span className="min-w-0">
        <span className="block max-w-44 truncate font-bold text-ink">
          {review.reviewer?.name || "Verified buyer"}
        </span>
        {review.reviewer?.email && (
          <span className="block max-w-44 truncate text-xs text-ink/55">
            {review.reviewer.email}
          </span>
        )}
      </span>
    </div>
  );
}

export default function AdminReviewsPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [productFilter, setProductFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [products, setProducts] = useState([]);

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, reviews: null, error: null });

  const [detailsTarget, setDetailsTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removeError, setRemoveError] = useState("");
  const [actingId, setActingId] = useState(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (productFilter) params.set("productId", productFilter);
    if (ratingFilter) params.set("rating", ratingFilter);
    if (statusFilter === "active") params.set("removed", "false");
    if (statusFilter === "removed") params.set("removed", "true");
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [productFilter, ratingFilter, statusFilter]);

  const requestKey = `admin-reviews${query}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.reviews === null;
  const hasActiveFilters = Boolean(productFilter || ratingFilter || statusFilter !== "all");

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/admin/products", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        // Reviews request below surfaces errors; product filter
        // simply stays at "All products".
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/admin/reviews${query}`, { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            reviews: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            reviews: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load reviews.",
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

  const openRemove = (review) => {
    setRemoveTarget(review);
    setRemoveError("");
  };

  const handleRemove = async (reason) => {
    if (!removeTarget || actingId) return;
    setActingId(removeTarget.id);
    setRemoveError("");
    try {
      await apiPatch(
        `/admin/reviews/${removeTarget.id}/remove`,
        { reason },
        { auth: true }
      );
      toast.success("Review removed.");
      setRemoveTarget(null);
      if (detailsTarget?.id === removeTarget.id) setDetailsTarget(null);
      refresh();
    } catch (err) {
      // Keep the dialog open with the server error visible.
      setRemoveError(err?.message || "Could not remove this review.");
    } finally {
      setActingId(null);
    }
  };

  const renderActions = (review) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setDetailsTarget(review)}
        className="h-9 rounded-full px-3.5 font-semibold"
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        View
      </Button>
      {!review.isRemoved && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={actingId === review.id}
          onClick={() => openRemove(review)}
          className="h-9 rounded-full px-3.5 font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
        >
          <ShieldOff className="h-4 w-4" aria-hidden="true" />
          Remove
        </Button>
      )}
    </div>
  );

  const commentCell = (review) => (
    <span className="line-clamp-2 max-w-72 text-ink/75">{review.comment}</span>
  );

  const removedNote = (review) =>
    review.isRemoved && review.removedReason ? (
      <span className="mt-1 block max-w-72 text-xs font-medium text-red-700">
        Removed: {review.removedReason}
      </span>
    ) : null;

  const body = (() => {
    if (result.error && isCurrent) {
      return (
        <div className="rounded-2xl border border-ink/10 bg-white">
          <EmptyState
            icon={TriangleAlert}
            title="Couldn't load reviews"
            description={result.error.message}
          >
            {result.error.status === 401 ? (
              <>
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/login?callbackURL=%2Fdashboard%2Fadmin%2Freviews">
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

    if (isInitialLoading) return <ListSkeleton rows={5} />;

    const reviews = result.reviews;
    if (!reviews || reviews.length === 0) {
      return (
        <div className="rounded-2xl border border-ink/10 bg-white">
          <EmptyState
            icon={Star}
            title={hasActiveFilters ? "No matching reviews" : "No reviews yet"}
            description={
              hasActiveFilters
                ? "No reviews match the selected filters."
                : "Reviews from verified buyers will appear here for moderation."
            }
          >
            {hasActiveFilters && (
              <Button
                type="button"
                onClick={() => {
                  setProductFilter("");
                  setRatingFilter("");
                  setStatusFilter("all");
                }}
                className="h-11 rounded-full px-6 font-bold"
              >
                Clear filters
              </Button>
            )}
          </EmptyState>
        </div>
      );
    }

    return (
      <div aria-busy={!isCurrent} className={!isCurrent ? "opacity-60 transition-opacity" : ""}>
        <div className="hidden overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
                <th scope="col" className="px-5 py-3.5">Reviewer</th>
                <th scope="col" className="px-5 py-3.5">Product</th>
                <th scope="col" className="px-5 py-3.5">Rating</th>
                <th scope="col" className="px-5 py-3.5">Comment</th>
                <th scope="col" className="px-5 py-3.5">Date</th>
                <th scope="col" className="px-5 py-3.5">Status</th>
                <th scope="col" className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr
                  key={review.id}
                  className={cn(
                    "border-b border-ink/8 last:border-0",
                    review.isRemoved && "bg-red-50/40"
                  )}
                >
                  <td className="px-5 py-3.5">{reviewerLines(review)}</td>
                  <td className="px-5 py-3.5">{identityLines(review)}</td>
                  <td className="px-5 py-3.5">
                    <StarsRating rating={review.rating} />
                  </td>
                  <td className="px-5 py-3.5">
                    {commentCell(review)}
                    {removedNote(review)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                    {formatDate(review.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <ReviewStatusBadge isRemoved={review.isRemoved} />
                  </td>
                  <td className="px-5 py-3.5">{renderActions(review)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 lg:hidden">
          {reviews.map((review) => (
            <article
              key={review.id}
              className={cn(
                "rounded-2xl border border-ink/10 bg-white p-4 shadow-sm",
                review.isRemoved && "border-red-200 bg-red-50/40"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                {identityLines(review)}
                <ReviewStatusBadge isRemoved={review.isRemoved} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                {reviewerLines(review)}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <StarsRating rating={review.rating} />
                <span className="text-sm text-ink/55">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/75">
                {review.comment}
              </p>
              {removedNote(review)}
              <div className="mt-3 border-t border-ink/8 pt-3">
                {renderActions(review)}
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  })();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Admin dashboard"
        title="Review moderation"
        description="Review verified-buyer reviews, inspect details, and remove anything that breaks the rules."
      />

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div className="min-w-52 flex-1 sm:max-w-72">
          <FilterField id="admin-review-product" label="Product">
            <SelectShell
              id="admin-review-product"
              value={productFilter}
              onChange={setProductFilter}
            >
              <option value="">All products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </SelectShell>
          </FilterField>
        </div>
        <div className="min-w-44 flex-1 sm:max-w-56">
          <FilterField id="admin-review-rating" label="Rating">
            <SelectShell
              id="admin-review-rating"
              value={ratingFilter}
              onChange={setRatingFilter}
            >
              {RATING_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectShell>
          </FilterField>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by moderation status"
        >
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
      </div>

      <div className="mt-6">{body}</div>

      {detailsTarget && (
        <ReviewDetailsDialog
          review={detailsTarget}
          onClose={() => setDetailsTarget(null)}
        />
      )}

      <RemoveReviewDialog
        review={removeTarget}
        isPending={actingId != null && removeTarget?.id === actingId}
        serverError={removeError}
        onConfirm={handleRemove}
        onCancel={() => {
          setRemoveTarget(null);
          setRemoveError("");
        }}
      />
    </section>
  );
}
