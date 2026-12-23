/**
 * Client-side review input validation. UX only — the Express API
 * re-validates every field and remains authoritative (rating must
 * be an integer 1–5; comment trimmed, required, ≤1000 chars;
 * removal reason trimmed, required, ≤1000 chars).
 */

export const REVIEW_COMMENT_MAX_LENGTH = 1000;
export const REMOVAL_REASON_MAX_LENGTH = 1000;

/**
 * Validate a review rating/comment pair.
 * Returns { error } on failure, or { error: null, rating, comment }
 * with the trimmed comment on success.
 */
export function validateReviewInput({ rating, comment } = {}) {
  if (rating === undefined || rating === null || rating === "") {
    return { error: "Please select a star rating." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Rating must be between 1 and 5 stars." };
  }
  if (typeof comment !== "string" || !comment.trim()) {
    return { error: "Please write a comment." };
  }
  const trimmed = comment.trim();
  if (trimmed.length > REVIEW_COMMENT_MAX_LENGTH) {
    return {
      error: `Comment must be at most ${REVIEW_COMMENT_MAX_LENGTH} characters.`,
    };
  }
  return { error: null, rating, comment: trimmed };
}

/**
 * Validate an admin removal reason (trimmed, required, ≤1000).
 * Returns { error } or { error: null, reason } with trimmed value.
 */
export function validateRemovalReason(reason) {
  if (typeof reason !== "string" || !reason.trim()) {
    return { error: "A removal reason is required." };
  }
  const trimmed = reason.trim();
  if (trimmed.length > REMOVAL_REASON_MAX_LENGTH) {
    return {
      error: `Removal reason must be at most ${REMOVAL_REASON_MAX_LENGTH} characters.`,
    };
  }
  return { error: null, reason: trimmed };
}
