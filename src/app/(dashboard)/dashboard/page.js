"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";

/**
 * Bare /dashboard entry point: send the signed-in user to the
 * overview for their verified session role. The dashboard layout
 * already blocks unauthenticated visits and shows a loading state
 * while the session is being checked, so this never flashes.
 */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const role = session?.user?.role;

  useEffect(() => {
    if (isPending || !session?.user) return;
    router.replace(getRoleDashboardPath(role));
  }, [isPending, session, role, router]);

  return (
    <section
      aria-busy="true"
      className="mx-auto w-full max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading your dashboard…</span>
      <div className="h-9 w-64 rounded-lg bg-ink/10" />
      <div className="mt-3 h-5 w-96 max-w-full rounded-lg bg-ink/10" />
    </section>
  );
}
