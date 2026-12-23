"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

import StarsRating from "@/app/components/reviews/StarsRating";
import UserAvatar from "@/app/components/dashboard/UserAvatar";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function DetailRow({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[15px] font-semibold break-words text-ink">
        {children}
      </dd>
    </div>
  );
}

export function ReviewStatusBadge({ isRemoved }) {
  return isRemoved ? (
    <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-red-700 uppercase ring-1 ring-red-600/25">
      Removed
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-lime-pop/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
      Active
    </span>
  );
}

/**
 * Admin read view of one review with its moderation state.
 * Presentational only; removal happens in RemoveReviewDialog.
 */
export default function ReviewDetailsDialog({ review, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  if (!review) return null;

  const product = review.product || {};

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-details-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar user={review.reviewer || {}} size="lg" />
            <div className="min-w-0">
              <h2
                id="review-details-title"
                className="truncate text-xl font-extrabold tracking-tight text-ink"
              >
                {review.reviewer?.name || "Verified buyer"}
              </h2>
              <p className="truncate text-sm text-ink/55">
                {review.reviewer?.email || "Reviewer"}
              </p>
              <div className="mt-2">
                <ReviewStatusBadge isRemoved={review.isRemoved} />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-sand/60 px-4 py-3">
          <StarsRating rating={review.rating} />
          <span className="text-sm font-bold text-ink">
            {review.rating} out of 5
          </span>
          <span className="text-sm text-ink/55">
            on <strong className="font-bold text-ink">{product.name || "Product"}</strong>
          </span>
        </div>

        <p className="mt-4 leading-relaxed whitespace-pre-line text-ink/80">
          {review.comment}
        </p>

        <dl
          className={cn(
            "mt-6 grid gap-x-6 gap-y-4 border-t border-ink/8 pt-5 sm:grid-cols-2"
          )}
        >
          <DetailRow label="Review date">{formatDate(review.createdAt)}</DetailRow>
          <DetailRow label="Last updated">{formatDate(review.updatedAt)}</DetailRow>
          <DetailRow label="Product">{product.name || "—"}</DetailRow>
          <DetailRow label="Seller">{product.sellerName || "—"}</DetailRow>
          {review.isRemoved && (
            <>
              <DetailRow label="Removed on">{formatDate(review.removedAt)}</DetailRow>
              <DetailRow label="Removal reason">
                {review.removedReason || "—"}
              </DetailRow>
            </>
          )}
        </dl>
      </div>
    </div>
  );
}
