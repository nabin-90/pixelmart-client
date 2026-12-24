"use client";

import { useEffect, useState } from "react";
import { Loader2, ShieldOff } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { Button } from "@/app/components/ui/button";
import {
  REMOVAL_REASON_MAX_LENGTH,
  validateRemovalReason,
} from "@/lib/review-validation.mjs";

/**
 * Admin remove-review dialog. Requires a moderation reason;
 * validation and server errors are shown inside the dialog and it
 * stays open until the removal succeeds. Mirrors the admin
 * product-reject dialog pattern.
 */
export default function RemoveReviewDialog({
  review,
  isPending = false,
  serverError = "",
  onConfirm,
  onCancel,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [reason, setReason] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [resetForReviewId, setResetForReviewId] = useState(null);

  // Reset the form whenever a different review is targeted
  // (React's adjust-state-during-render pattern).
  if (review && resetForReviewId !== review.id) {
    setResetForReviewId(review.id);
    setReason("");
    setFieldError("");
  }

  useEffect(() => {
    if (!review) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isPending) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [review, isPending, onCancel]);

  if (!review) return null;

  const shownError = fieldError || serverError;
  const productName = review.product?.name || "this product";
  const reviewerName = review.reviewer?.name || "this reviewer";

  const handleConfirm = () => {
    const { error, reason: trimmed } = validateRemovalReason(reason);
    if (error) {
      setFieldError(error);
      return;
    }
    setFieldError("");
    onConfirm(trimmed);
  };

  const panelMotion = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, scale: 0.97, y: 8 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isPending) onCancel();
      }}
    >
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="remove-review-title"
        aria-describedby="remove-review-description"
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
        {...panelMotion}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
          <ShieldOff className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2
          id="remove-review-title"
          className="mt-4 text-xl font-extrabold tracking-tight text-ink"
        >
          Remove this review?
        </h2>
        <p
          id="remove-review-description"
          className="mt-2 text-[15px] leading-relaxed text-ink/65"
        >
          The review by{" "}
          <strong className="font-bold text-ink">{reviewerName}</strong> on{" "}
          <strong className="font-bold text-ink">{productName}</strong> will
          be hidden from buyers and excluded from the product rating. A
          reason is required and recorded.
        </p>

        <div className="mt-5">
          <label
            htmlFor="remove-review-reason"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            Moderation reason
          </label>
          <textarea
            id="remove-review-reason"
            rows={4}
            autoFocus
            value={reason}
            disabled={isPending}
            maxLength={REMOVAL_REASON_MAX_LENGTH}
            onChange={(event) => {
              setReason(event.target.value);
              setFieldError("");
            }}
            placeholder="Explain why this review is being removed…"
            aria-invalid={Boolean(shownError)}
            aria-describedby={shownError ? "remove-review-error" : undefined}
            className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:opacity-50 md:text-sm"
          />
          {shownError && (
            <p
              id="remove-review-error"
              role="alert"
              className="mt-1.5 text-sm font-medium text-red-700"
            >
              {shownError}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
            className="h-11 rounded-full px-6 font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isPending || !reason.trim()}
            onClick={handleConfirm}
            className="h-11 rounded-full bg-destructive px-6 font-semibold text-white shadow-sm hover:bg-destructive/90"
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Removing…
              </>
            ) : (
              "Remove Review"
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
