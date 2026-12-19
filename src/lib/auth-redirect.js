/**
 * Post-authentication redirect helpers.
 * Pure functions with no server-only data, safe to import from any
 * client or server module.
 */

const ROLE_DASHBOARD_PATHS = {
  buyer: "/dashboard/buyer",
  seller: "/dashboard/seller",
  admin: "/dashboard/admin",
};

/**
 * Return the dashboard path for a verified session role.
 * Unknown/missing roles fall back to the buyer dashboard (the default
 * role every new account receives).
 */
export function getRoleDashboardPath(role) {
  return ROLE_DASHBOARD_PATHS[role] ?? ROLE_DASHBOARD_PATHS.buyer;
}

/**
 * Validate a user-supplied callbackURL.
 * Only same-origin absolute paths ("/...") are allowed. External URLs,
 * protocol-relative URLs ("//host"), backslash tricks, and encoded
 * variants of those are rejected (returns null).
 */
export function getSafeCallbackUrl(raw) {
  if (!raw || typeof raw !== "string") return null;

  const value = raw.trim();
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.includes("\\")) return null;
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;

  try {
    const decoded = decodeURIComponent(value);
    if (decoded.startsWith("//") || decoded.startsWith("/\\")) return null;
    if (decoded.includes("\\")) return null;
  } catch {
    return null;
  }

  return value;
}

/**
 * Decide where to send a freshly authenticated user:
 * 1. a safe callbackURL, if one was supplied;
 * 2. otherwise the dashboard for their verified session role.
 * The role always comes from the server-verified session, never from
 * URL parameters.
 */
export function resolvePostAuthRedirect(role, rawCallbackUrl) {
  return getSafeCallbackUrl(rawCallbackUrl) ?? getRoleDashboardPath(role);
}
