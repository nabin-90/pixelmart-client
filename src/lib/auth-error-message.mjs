/**
 * Maps Better Auth client errors to user-safe messages.
 *
 * Only genuine credential/validation responses (401/422 carrying a
 * server message) are shown verbatim. Everything else — 5xx,
 * empty-message failures, network errors — collapses to a generic
 * message so a backend/database outage is never mislabeled as
 * "Invalid email or password" (the production masking defect from
 * Phase 15K-D.4.1). Raw server errors are never exposed beyond
 * the credential/validation class above.
 */
export function getSafeAuthErrorMessage(error, { invalidCredentials = false } = {}) {
  const status = error?.status ?? error?.statusCode;
  const message =
    typeof error?.message === "string" ? error.message.trim() : "";

  if ((status === 401 || status === 422) && message) {
    if (invalidCredentials) {
      return "Invalid email or password. Please try again.";
    }
    return message;
  }
  return "Something went wrong. Please try again.";
}
