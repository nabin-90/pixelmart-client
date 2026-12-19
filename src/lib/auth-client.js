import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Browser Better Auth client.
 * Contains no secrets or server-only configuration; it talks to the
 * `/api/auth/*` route handlers on the same origin.
 */
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/**
 * Public feature flag for Google sign-in. This is a NEXT_PUBLIC_*
 * variable, so it is safe to expose to the browser — it contains no
 * credential. Only set it to "true" when GOOGLE_CLIENT_ID and
 * GOOGLE_CLIENT_SECRET are also configured on the server.
 */
export const isGoogleAuthEnabled =
  process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true" ||
  process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "1";
