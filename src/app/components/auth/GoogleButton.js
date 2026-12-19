"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import { authClient, isGoogleAuthEnabled } from "@/lib/auth-client";

/**
 * "Continue with Google" button.
 * Renders nothing unless the public NEXT_PUBLIC_ENABLE_GOOGLE_AUTH
 * flag is enabled (which deployment sets only when the server-side
 * Google credentials exist). Exposes no secrets.
 */
export default function GoogleButton({ callbackURL, disabled = false }) {
  const [isLoading, setIsLoading] = useState(false);

  if (!isGoogleAuthEnabled) return null;

  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    setIsLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
    if (error) {
      toast.error(error.message || "Could not continue with Google.");
      setIsLoading(false);
    }
    // On success the browser is redirected to Google, then back.
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleGoogleSignIn}
      disabled={disabled || isLoading}
      className="h-12 w-full rounded-full border-ink/15 bg-white text-base font-semibold shadow-none hover:bg-sand/60"
    >
      {isLoading ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <span
          aria-hidden="true"
          className="bg-gradient-to-br from-[#EA4335] via-[#FBBC05] to-[#34A853] bg-clip-text text-xl font-black text-transparent"
        >
          G
        </span>
      )}
      {isLoading ? "Redirecting to Google…" : "Continue with Google"}
    </Button>
  );
}

export function GoogleDivider() {
  if (!isGoogleAuthEnabled) return null;
  return (
    <div className="my-6 flex items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-ink/10" />
      <span className="text-xs font-semibold tracking-wide text-ink/45 uppercase">
        or continue with email
      </span>
      <span className="h-px flex-1 bg-ink/10" />
    </div>
  );
}
