"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, MessageSquare, PencilLine, RotateCcw, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import ConfirmDeleteReviewDialog from "@/app/components/reviews/ConfirmDeleteReviewDialog";
import EmptyState from "@/app/components/products/EmptyState";
import ReviewForm from "@/app/components/reviews/ReviewForm";
import StarsRating from "@/app/components/reviews/StarsRating";
import UserAvatar from "@/app/components/dashboard/UserAvatar";
import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

/**
 * Reviews panel for the public product detail page.
 *
 * Public list: GET /products/:id/reviews (genuine reviews only).
 * Buyer actions use the verified-review APIs; the signed-in buyer's
 * own review is located via GET /reviews/me (public reviews carry
 * no buyer id by design). Eligibility is always decided by the
 * server from paid order snapshots — UI role checks here are only
 * to decide which controls to show, never authorization.
 */
export default function ProductReviews({ productId, product, onProductRefresh }) {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const isBuyer = user?.role === "buyer";
  const isOwnProductSeller =
    Boolean(user?.id) && String(user.id) === String(product?.sellerId ?? "");

  const [reviewsNonce, setReviewsNonce] = useState(0);
  const [reviewsResult, setReviewsResult] = useState({
    key: null,
    reviews: null,
    error: null,
  });
  const reviewsKey = `product-reviews-${productId}#${reviewsNonce}`;
  const reviewsCurrent = reviewsResult.key === reviewsKey;

  // The buyer's own review of this product (from /reviews/me).
  const [ownNonce, setOwnNonce] = useState(0);
  const [ownResult, setOwnResult] = useState({ key: null, review: null });
  const ownKey = `own-review-${productId}#${ownNonce}`;
  const ownCurrent = ownResult.key === ownKey;
  const ownReview = isBuyer && ownCurrent ? ownResult.review : null;

  const [editing, setEditing] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet(`/products/${encodeURIComponent(productId)}/reviews`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!cancelled) {
          setReviewsResult({
            key: reviewsKey,
            reviews: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setReviewsResult({
            key: reviewsKey,
            reviews: null,
            error: err?.message || "Could not load reviews.",
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [productId, reviewsKey]);

  useEffect(() => {
    if (!isBuyer) return undefined;
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/reviews/me", { auth: true, signal: controller.signal })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setOwnResult({
          key: ownKey,
          review:
            list.find((r) => String(r.product?.id) === String(productId)) ?? null,
        });
      })
      .catch((err) => {
        // Own-review lookup failing (e.g. session hiccup) must not
        // block the public list; the form submit still surfaces
        // authoritative backend errors.
        if (!cancelled && err?.name !== "AbortError") {
          setOwnResult({ key: ownKey, review: null });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isBuyer, productId, ownKey]);

  const refreshAll = async () => {
    setReviewsNonce((n) => n + 1);
    setOwnNonce((n) => n + 1);
    setEditing(false);
    setFormError("");
    if (onProductRefresh) await onProductRefresh();
  };

  const handleCreate = async (rating, comment) => {
    setSubmitting(true);
    setFormError("");
    try {
      await apiPost(
        "/reviews",
        { productId, rating, comment },
        { auth: true }
      );
      toast.success("Your review has been submitted. Thank you!");
      await refreshAll();
      return true;
    } catch (err) {
      // e.g. 403 "You can only review products you have purchased"
      setFormError(err?.message || "Could not submit your review.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (rating, comment) => {
    if (!ownReview) return false;
    setSubmitting(true);
    setFormError("");
    try {
      await apiPatch(
        `/reviews/${ownReview.id}`,
        { rating, comment },
        { auth: true }
      );
      toast.success("Your review has been updated.");
      await refreshAll();
      return true;
    } catch (err) {
      setFormError(err?.message || "Could not update your review.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!ownReview) return;
    setDeleting(true);
    try {
      await apiDelete(`/reviews/${ownReview.id}`, { auth: true });
      toast.success("Your review has been deleted.");
      setDeleteOpen(false);
      await refreshAll();
    } catch (err) {
      toast.error(err?.message || "Could not delete your review.");
    } finally {
      setDeleting(false);
    }
  };

  const reviewsLoading = !reviewsCurrent;
  const reviews = reviewsCurrent ? reviewsResult.reviews : null;
  const reviewsError = reviewsCurrent ? reviewsResult.error : null;

  return (
    <div>
      {reviewsLoading ? (
        <div aria-busy="true" aria-label="Loading reviews" className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="animate-pulse rounded-xl bg-sand/70 p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-ink/10" />
                <div className="h-4 w-32 rounded bg-ink/10" />
              </div>
              <div className="mt-3 h-3.5 w-full rounded bg-ink/10" />
              <div className="mt-2 h-3.5 w-2/3 rounded bg-ink/10" />
            </div>
          ))}
        </div>
      ) : reviewsError ? (
        <div className="rounded-xl border border-ink/10 bg-sand/50 px-4 py-5 text-center">
          <TriangleAlert
            className="mx-auto h-6 w-6 text-red-600"
            aria-hidden="true"
          />
          <p className="mt-2 text-sm font-semibold text-ink">
            Couldn&apos;t load reviews
          </p>
          <p className="mt-1 text-sm text-ink/60">{reviewsError}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setReviewsNonce((n) => n + 1)}
            className="mt-3 h-9 rounded-full px-4 font-bold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : reviews && reviews.length > 0 ? (
        <ul className="space-y-4">
          {reviews.map((review) => {
            const isOwn = ownReview && String(review.id) === String(ownReview.id);
            return (
              <li
                key={review.id}
                className={
                  isOwn
                    ? "rounded-xl border border-primary/30 bg-primary/5 p-4"
                    : "rounded-xl border border-ink/10 bg-sand/40 p-4"
                }
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <UserAvatar user={review.reviewer || {}} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink">
                      {review.reviewer?.name || "Verified buyer"}
                    </span>
                    <span className="block text-xs text-ink/50">
                      {formatDate(review.createdAt)}
                    </span>
                  </span>
                  {isOwn && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary uppercase ring-1 ring-primary/25">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Your review
                    </span>
                  )}
                  <StarsRating rating={review.rating} className="ml-auto" />
                </div>
                <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-ink/75">
                  {review.comment}
                </p>
                {isOwn && !editing && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(true);
                        setFormError("");
                      }}
                      className="h-9 rounded-full px-4 font-semibold"
                    >
                      <PencilLine className="h-4 w-4" aria-hidden="true" />
                      Edit review
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteOpen(true)}
                      className="h-9 rounded-full px-4 font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete review
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Reviews from verified buyers will appear here once they are available."
        />
      )}

      {/* Buyer write/edit area (backend eligibility is authoritative) */}
      {isBuyer && (
        <div className="mt-6 border-t border-ink/10 pt-6">
          {isOwnProductSeller ? (
            <p className="rounded-xl bg-sand/60 px-4 py-3 text-sm leading-relaxed text-ink/65">
              This is your product, so you can&apos;t review it. Reviews can
              only come from verified buyers.
            </p>
          ) : editing && ownReview ? (
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-ink">
                Edit your review
              </h3>
              <div className="mt-4">
                <ReviewForm
                  key={`edit-${ownReview.id}-${ownReview.updatedAt || ""}`}
                  textareaId="product-review-edit-comment"
                  initialRating={ownReview.rating}
                  initialComment={ownReview.comment}
                  submitLabel="Save changes"
                  submittingLabel="Saving…"
                  isSubmitting={submitting}
                  serverError={formError}
                  onSubmit={handleUpdate}
                  onCancel={() => {
                    setEditing(false);
                    setFormError("");
                  }}
                />
              </div>
            </div>
          ) : !ownReview ? (
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-ink">
                Write a review
              </h3>
              <p className="mt-1 text-sm text-ink/55">
                Only buyers who purchased this product can review it — the
                server checks your paid orders.
              </p>
              <div className="mt-4">
                <ReviewForm
                  key={`create-${reviewsNonce}`}
                  textareaId="product-review-create-comment"
                  submitLabel="Submit review"
                  isSubmitting={submitting}
                  serverError={formError}
                  onSubmit={handleCreate}
                />
              </div>
            </div>
          ) : null}
        </div>
      )}

      {!user && (
        <p className="mt-6 border-t border-ink/10 pt-5 text-sm leading-relaxed text-ink/60">
          <Link
            href={`/login?callbackURL=${encodeURIComponent(`/products/${productId}`)}`}
            className="font-bold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            Log in as a buyer
          </Link>{" "}
          to review this product after purchasing it.
        </p>
      )}

      {user && !isBuyer && !isOwnProductSeller && (
        <p className="mt-6 border-t border-ink/10 pt-5 text-sm leading-relaxed text-ink/60">
          Only buyers can write reviews on PixelMart.
        </p>
      )}

      <ConfirmDeleteReviewDialog
        open={deleteOpen}
        productName={product?.name}
        isPending={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
