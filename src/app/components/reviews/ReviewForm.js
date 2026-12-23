"use client";

import { useState } from "react";
import { Loader2, SendHorizonal } from "lucide-react";

import InteractiveStarRating from "@/app/components/reviews/InteractiveStarRating";
import { Button } from "@/app/components/ui/button";
import {
  REVIEW_COMMENT_MAX_LENGTH,
  validateReviewInput,
} from "@/lib/review-validation.mjs";

/**
 * Create/edit review form. Client validation is UX only — the API
 * re-validates and its error (e.g. eligibility from paid-order
 * snapshots) is shown here via `serverError`, keeping the entered
 * rating/comment intact. `onSubmit(rating, comment)` resolves true
 * on success (parent refreshes lists) or false to stay open.
 */
export default function ReviewForm({
  initialRating = 0,
  initialComment = "",
  submitLabel = "Submit review",
  submittingLabel = "Submitting…",
  isSubmitting = false,
  serverError = "",
  onSubmit,
  onCancel,
  textareaId,
}) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [fieldError, setFieldError] = useState("");
  const [announcementId] = useState(
    () => `rating-status-${Math.random().toString(36).slice(2, 9)}`
  );

  const shownError = fieldError || serverError;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { error, comment: trimmed } = validateReviewInput({ rating, comment });
    if (error) {
      setFieldError(error);
      return;
    }
    setFieldError("");
    await onSubmit(rating, trimmed);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <span id={`${textareaId}-label`} className="mb-1.5 block text-sm font-semibold text-ink">
          Your rating
        </span>
        <InteractiveStarRating
          value={rating}
          disabled={isSubmitting}
          id={announcementId}
          onChange={(value) => {
            setRating(value);
            setFieldError("");
          }}
        />
      </div>

      <div>
        <label
          htmlFor={textareaId}
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Your review
        </label>
        <textarea
          id={textareaId}
          rows={4}
          value={comment}
          disabled={isSubmitting}
          onChange={(event) => {
            setComment(event.target.value);
            setFieldError("");
          }}
          maxLength={REVIEW_COMMENT_MAX_LENGTH}
          placeholder="Share what worked for you with this product…"
          aria-invalid={Boolean(shownError)}
          aria-describedby={shownError ? `${textareaId}-error` : `${textareaId}-count`}
          className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:opacity-50 md:text-sm"
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {shownError ? (
            <p
              id={`${textareaId}-error`}
              role="alert"
              className="text-sm font-medium text-red-700"
            >
              {shownError}
            </p>
          ) : (
            <span id={`${textareaId}-count`} className="sr-only">
              Maximum {REVIEW_COMMENT_MAX_LENGTH} characters
            </span>
          )}
          <span
            aria-hidden="true"
            className="ml-auto shrink-0 text-xs font-medium text-ink/45"
          >
            {comment.trim().length}/{REVIEW_COMMENT_MAX_LENGTH}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-full px-6 font-bold shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              {submittingLabel}
            </>
          ) : (
            <>
              <SendHorizonal aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
            className="h-11 rounded-full px-5 font-semibold"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
