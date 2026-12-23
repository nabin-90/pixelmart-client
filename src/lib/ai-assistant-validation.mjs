/**
 * Client-side validation for the AI assistant query box. UX only —
 * the Express API re-validates (non-empty after trim, ≤500 chars)
 * and remains authoritative.
 */

export const ASSISTANT_MESSAGE_MAX_LENGTH = 500;

/**
 * Returns { error } on failure, or { error: null, message } with
 * the trimmed message on success.
 */
export function validateAssistantMessage(value) {
  if (typeof value !== "string" || !value.trim()) {
    return { error: "Please describe what you are looking for." };
  }
  const trimmed = value.trim();
  if (trimmed.length > ASSISTANT_MESSAGE_MAX_LENGTH) {
    return {
      error: `Please keep your request under ${ASSISTANT_MESSAGE_MAX_LENGTH} characters.`,
    };
  }
  return { error: null, message: trimmed };
}
