import { mongodbAdapter } from "@better-auth/mongo-adapter";
import {
  APIError,
  createAuthMiddleware,
  getAuthoritativeSessionFromCtx,
} from "better-auth/api";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";

import { ensureMongoConnected, getMongoClient, getMongoDb } from "@/lib/mongodb";
import { getPhoneValidationErrorCode } from "@/lib/phone-validation.mjs";

/**
 * Server-only Better Auth configuration.
 * Only import this module from server code (route handlers, server
 * functions/components) — never from client components.
 */

export const USER_ROLES = ["buyer", "seller", "admin"];
export const ACCOUNT_STATUSES = ["active", "blocked"];

function onlyAllowedValues(allowedValues, fieldName) {
  return (value) => {
    if (value == null) return value;
    if (!allowedValues.includes(value)) {
      throw new Error(`Invalid ${fieldName}`);
    }
    return value;
  };
}

// Google sign-in is optional: only enable it when both credentials exist.
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const isGoogleConfigured = Boolean(googleClientId && googleClientSecret);

function buildAuth() {
  return betterAuth({
  appName: "PixelMart",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  database: mongodbAdapter(getMongoDb(), {
    client: getMongoClient(),
    // MongoDB Atlas runs as a replica set, which supports
    // multi-document transactions, so they are enabled explicitly.
    // (A standalone MongoDB server would require `transaction: false`.)
    transaction: true,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  ...(isGoogleConfigured
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      // Server-controlled: clients can never supply `role` on sign-up,
      // OAuth registration, or profile update (`input: false`). New
      // users always start as buyers; only server code may change this.
      role: {
        type: "string",
        required: true,
        defaultValue: "buyer",
        input: false,
        returned: true,
        transform: {
          input: onlyAllowedValues(USER_ROLES, "role"),
        },
      },
      // Account status is likewise server-controlled (e.g. an admin may
      // later set it to "blocked"); registration always starts "active".
      status: {
        type: "string",
        required: true,
        defaultValue: "active",
        input: false,
        returned: true,
        transform: {
          input: onlyAllowedValues(ACCOUNT_STATUSES, "status"),
        },
      },
      // Optional, user-editable profile fields (Phase 6D). Clients may
      // supply these on sign-up and change them later via
      // authClient.updateUser (`input: true`, the default). They are
      // optional and have no default, so existing accounts simply have
      // no value until the user sets one — the MongoDB adapter stores
      // them sparsely on the user document. Length/format rules are
      // enforced by the profile form and re-checked on the server by
      // the transform inputs below.
      phone: {
        type: "string",
        required: false,
        input: true,
        returned: true,
        transform: {
          input: (value) => {
            if (value == null) return value;
            if (typeof value !== "string") {
              throw new APIError("BAD_REQUEST", {
                message: "Phone must be a valid phone number.",
              });
            }
            const trimmed = value.trim();
            if (trimmed === "") return null;
            // Shared with the client profile form: length, allowed
            // characters, and a minimum of 7 actual digits.
            if (getPhoneValidationErrorCode(trimmed)) {
              throw new APIError("BAD_REQUEST", {
                message: "Phone must be a valid phone number.",
              });
            }
            return trimmed;
          },
        },
      },
      bio: {
        type: "string",
        required: false,
        input: true,
        returned: true,
        transform: {
          input: (value) => {
            if (value == null) return value;
            if (typeof value !== "string") {
              throw new APIError("BAD_REQUEST", {
                message: "Bio must be at most 500 characters.",
              });
            }
            const trimmed = value.trim();
            if (trimmed === "") return null;
            if (trimmed.length > 500) {
              throw new APIError("BAD_REQUEST", {
                message: "Bio must be at most 500 characters.",
              });
            }
            return trimmed;
          },
        },
      },
    },
  },
  hooks: {
    // Server-side password complexity (length is enforced by
    // emailAndPassword above): sign-up passwords must contain at least
    // one uppercase and one lowercase letter. This runs on the server
    // for every sign-up request, regardless of client validation.
    //
    // Blocked-account protection (Phase 7): before-hooks run before
    // the endpoint handler (and its session middleware), so the
    // session is resolved here with getAuthoritativeSessionFromCtx,
    // which re-reads the database session for stateful deployments
    // instead of trusting the cookie cache. That makes blocking
    // effective immediately: a blocked user cannot update their
    // profile, change credentials, link/unlink accounts, or mint API
    // tokens. Sign-out and get-session are deliberately NOT in the
    // protected set, so a blocked user can always clear their own
    // session; sign-in is likewise untouched. Unauthenticated calls
    // resolve to no session and remain governed by the endpoints'
    // own 401 handling.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = ctx.body?.password;
        if (
          typeof password === "string" &&
          (!/[A-Z]/.test(password) || !/[a-z]/.test(password))
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must contain at least one uppercase letter and one lowercase letter.",
          });
        }
        return;
      }

      const BLOCKED_PROTECTED_PATHS = new Set([
        "/update-user",
        "/change-email",
        "/change-password",
        "/update-session",
        "/link-social",
        "/unlink-account",
        "/get-access-token",
        "/token",
      ]);
      if (!BLOCKED_PROTECTED_PATHS.has(ctx.path)) {
        return;
      }

      let session = null;
      try {
        session = await getAuthoritativeSessionFromCtx(ctx);
      } catch {
        session = null;
      }
      if (session?.user?.status === "blocked") {
        throw new APIError("FORBIDDEN", {
          message:
            "Your account has been blocked. You cannot perform this action while blocked.",
        });
      }
    }),
  },
  // jwt(): issues JWKS-verifiable JWTs for the future Express API.
  // nextCookies(): lets server actions/RSC set auth cookies (must be last).
  plugins: [
    jwt({
      jwt: {
        // Minimal JWT payload for the Express API: identity claims
        // only. No email, image, password, or other user fields. The
        // subject remains the default (authenticated user's ID).
        definePayload: ({ user }) => ({
          id: user.id,
          role: user.role,
        }),
      },
    }),
    nextCookies(),
  ],
  });
}

// Lazy, client-identity-keyed Better Auth instance. The previous
// import-time singleton permanently captured whatever client
// existed at module load — including one whose initial connect
// had failed (dead topology reused forever on Vercel). Now the
// instance is built only AFTER ensureMongoConnected() succeeds
// against a specific client, is reused while that identity is
// unchanged, and is rebuilt against a fresh client after a
// recovered connection failure.
let cachedAuth = null;
let cachedAuthClient = null;

export async function getAuth() {
  const client = await ensureMongoConnected();
  if (cachedAuth && cachedAuthClient === client) {
    return cachedAuth;
  }
  cachedAuth = buildAuth();
  cachedAuthClient = client;
  return cachedAuth;
}
