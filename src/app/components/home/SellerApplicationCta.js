"use client";

import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";

const APPLICATION_PATH = "/dashboard/buyer/seller-application";

/**
 * Session-aware call to action for the public /become-a-seller page.
 * Guests are sent to register/log in with a safe same-origin
 * callback back to the application page; signed-in users go
 * straight to the destination for their verified session role.
 * No role is ever chosen client-side — the session role only picks
 * the link, and the server re-checks authorization on every call.
 */
export default function SellerApplicationCta() {
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;

  if (isPending) {
    return (
      <div aria-busy="true" className="flex flex-wrap justify-center gap-3">
        <span className="inline-flex h-12 items-center gap-2 rounded-full bg-brand/10 px-7 text-base font-bold text-brand">
          <Loader2 className="animate-spin" aria-hidden="true" />
          Loading…
        </span>
      </div>
    );
  }

  if (!user) {
    const callback = encodeURIComponent(APPLICATION_PATH);
    return (
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          asChild
          className="h-12 rounded-full px-7 text-base font-bold shadow-md"
        >
          <Link href={`/register?callbackURL=${callback}`}>
            Create account to apply
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-12 rounded-full bg-white/70 px-7 text-base font-semibold"
        >
          <Link href={`/login?callbackURL=${callback}`}>Log in to apply</Link>
        </Button>
      </div>
    );
  }

  if (user.role === "seller" || user.role === "admin") {
    return (
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          asChild
          className="h-12 rounded-full px-7 text-base font-bold shadow-md"
        >
          <Link href={getRoleDashboardPath(user.role)}>
            Go to your dashboard
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button
        asChild
        className="h-12 rounded-full px-7 text-base font-bold shadow-md"
      >
        <Link href={APPLICATION_PATH}>
          Submit your seller application
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
