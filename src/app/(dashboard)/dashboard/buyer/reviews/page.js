"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PencilLine, RotateCcw, Star, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import ConfirmDeleteReviewDialog from "@/app/components/reviews/ConfirmDeleteReviewDialog";
import ReviewForm from "@/app/components/reviews/ReviewForm";
import StarsRating from "@/app/components/reviews/StarsRating";
import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiDelete, apiGet, apiPatch } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function BuyerReviewsPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, reviews: null, error: null });
  const requestKey = `buyer-reviews#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading = !isCurrent && result.reviews === null;

  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [submittingId, setSubmittingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/reviews/me", { auth: true, signal: controller.signal })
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
              message: err?.message || "Could not load your reviews.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  const refresh = () => {
    setEditingId(null);
    setFormError("");
    setNonce((n) => n + 1);
  };

  const handleUpdate = async (review, rating, comment) => {
    setSubmittingId(review.id);
    setFormError("");
    try {
      await apiPatch(
        `/reviews/${review.id}`,
        { rating, comment },
        { auth: true }
      );
      toast.success("Your review has been updated.");
      refresh();
      return true;
    } catch (err) {
      setFormError(err?.message || "Could not update your review.");
      return false;
    } finally {
      setSubmittingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/reviews/${deleteTarget.id}`, { auth: true });
      toast.success("Your review has been deleted.");
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      toast.error(err?.message || "Could not delete your review.");
    } finally {
      setDeleting(false);
    }
  };

  const shell = (children) => (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title="My reviews"
        description="Reviews you have written for products you purchased."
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
          title="Couldn't load your reviews"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href="/login?callbackURL=%2Fdashboard%2Fbuyer%2Freviews">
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

  const reviews = result.reviews;

  if (!reviews || reviews.length === 0) {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="After purchasing a product, you can review it from its product page. Your reviews will appear here."
        >
          <Button asChild className="h-11 rounded-full px-6 font-bold">
            <Link href="/dashboard/buyer/orders">View your orders</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full px-6 font-semibold"
          >
            <Link href="/products">Browse products</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  return shell(
    <>
      <div
        aria-busy={!isCurrent}
        className={cn("mt-8 space-y-4", !isCurrent && "opacity-60 transition-opacity")}
      >
        {reviews.map((review) => {
          const isEditing = editingId === review.id;
          const product = review.product || {};
          return (
            <article
              key={review.id}
              className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start gap-4">
                <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {product.thumbnail ? (
                    <Image
                      src={product.thumbnail}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : null}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {product.id ? (
                      <Link
                        href={`/products/${product.id}`}
                        className="font-extrabold tracking-tight text-ink underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
                      >
                        {product.name || "Product"}
                      </Link>
                    ) : (
                      <span className="font-extrabold tracking-tight text-ink">
                        {product.name || "Product"}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <StarsRating rating={review.rating} />
                    <span className="text-sm text-ink/50">
                      {formatDate(review.createdAt)}
                      {review.updatedAt &&
                        review.updatedAt !== review.createdAt &&
                        ` · edited ${formatDate(review.updatedAt)}`}
                    </span>
                  </div>
                </div>
                {!isEditing && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(review.id);
                        setFormError("");
                      }}
                      className="h-9 rounded-full px-4 font-semibold"
                    >
                      <PencilLine className="h-4 w-4" aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(review)}
                      className="h-9 rounded-full px-4 font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                )}
              </div>

              {isEditing ? (
                <div className="mt-4 border-t border-ink/8 pt-4">
                  <ReviewForm
                    key={`edit-${review.id}-${review.updatedAt || ""}`}
                    textareaId={`buyer-review-edit-${review.id}`}
                    initialRating={review.rating}
                    initialComment={review.comment}
                    submitLabel="Save changes"
                    submittingLabel="Saving…"
                    isSubmitting={submittingId === review.id}
                    serverError={formError}
                    onSubmit={(rating, comment) =>
                      handleUpdate(review, rating, comment)
                    }
                    onCancel={() => {
                      setEditingId(null);
                      setFormError("");
                    }}
                  />
                </div>
              ) : (
                <p className="mt-3 leading-relaxed whitespace-pre-line text-ink/75">
                  {review.comment}
                </p>
              )}
            </article>
          );
        })}
      </div>

      <ConfirmDeleteReviewDialog
        open={Boolean(deleteTarget)}
        productName={deleteTarget?.product?.name}
        isPending={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
