import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  REVIEW_COMMENT_MAX_LENGTH,
  REMOVAL_REASON_MAX_LENGTH,
  validateRemovalReason,
  validateReviewInput,
} from "../src/lib/review-validation.mjs";

describe("validateReviewInput", () => {
  it("accepts a valid rating and trims the comment", () => {
    assert.deepEqual(
      validateReviewInput({ rating: 5, comment: "  Loved it  " }),
      { error: null, rating: 5, comment: "Loved it" }
    );
  });

  it("accepts boundary ratings 1 and 5", () => {
    assert.equal(validateReviewInput({ rating: 1, comment: "x" }).error, null);
    assert.equal(validateReviewInput({ rating: 5, comment: "x" }).error, null);
  });

  it("rejects a missing rating", () => {
    assert.match(validateReviewInput({ comment: "x" }).error, /star rating/);
    assert.match(
      validateReviewInput({ rating: null, comment: "x" }).error,
      /star rating/
    );
  });

  it("rejects out-of-range and non-integer ratings", () => {
    for (const rating of [0, 6, 3.5, -1, Number.NaN]) {
      assert.ok(
        validateReviewInput({ rating, comment: "x" }).error,
        `rating ${rating} should fail`
      );
    }
  });

  it("rejects empty and whitespace-only comments", () => {
    assert.match(validateReviewInput({ rating: 4, comment: "" }).error, /comment/);
    assert.match(
      validateReviewInput({ rating: 4, comment: "   " }).error,
      /comment/
    );
    assert.match(validateReviewInput({ rating: 4 }).error, /comment/);
  });

  it("rejects comments over the maximum length", () => {
    const tooLong = "x".repeat(REVIEW_COMMENT_MAX_LENGTH + 1);
    assert.match(
      validateReviewInput({ rating: 4, comment: tooLong }).error,
      /at most 1000/
    );
    const atMax = "x".repeat(REVIEW_COMMENT_MAX_LENGTH);
    assert.equal(validateReviewInput({ rating: 4, comment: atMax }).error, null);
  });
});

describe("validateRemovalReason", () => {
  it("accepts and trims a valid reason", () => {
    assert.deepEqual(validateRemovalReason("  Spam  "), {
      error: null,
      reason: "Spam",
    });
  });

  it("rejects empty reasons", () => {
    assert.match(validateRemovalReason("").error, /required/);
    assert.match(validateRemovalReason("   ").error, /required/);
    assert.match(validateRemovalReason(undefined).error, /required/);
  });

  it("rejects reasons over the maximum length", () => {
    const tooLong = "x".repeat(REMOVAL_REASON_MAX_LENGTH + 1);
    assert.match(validateRemovalReason(tooLong).error, /at most 1000/);
  });
});
