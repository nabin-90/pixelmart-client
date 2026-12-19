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
