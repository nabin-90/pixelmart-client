/**
 * Shared phone validation used by both the profile form (client) and
 * the Better Auth `phone` additional-field transform (server), so
 * the two can never drift apart. A non-empty phone must be 7–20
 * characters of digits/spaces/+/-round brackets/dot AND contain at
 * least 7 actual digits (so "+( ) - ." style strings are rejected).
 */
export const PHONE_MIN_LENGTH = 7;
export const PHONE_MAX_LENGTH = 20;
export const PHONE_MIN_DIGITS = 7;

const PHONE_PATTERN = /^[+()\-.\s\d]+$/;

export function countPhoneDigits(value) {
  return String(value ?? "").replace(/\D/g, "").length;
}

/**
 * Validate an already-trimmed phone string.
 * Returns "length" | "characters" | "digits", or null when valid.
 */
export function getPhoneValidationErrorCode(trimmedPhone) {
  if (
    trimmedPhone.length < PHONE_MIN_LENGTH ||
    trimmedPhone.length > PHONE_MAX_LENGTH
  ) {
    return "length";
  }
  if (!PHONE_PATTERN.test(trimmedPhone)) {
    return "characters";
  }
  if (countPhoneDigits(trimmedPhone) < PHONE_MIN_DIGITS) {
    return "digits";
  }
  return null;
}
