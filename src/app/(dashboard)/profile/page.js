"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";
import { getRoleProfilePath } from "@/lib/dashboard-navigation";

/**
 * /profile shortcut: redirect to the role-specific profile page for
 * the verified session role. The surrounding dashboard layout
 * handles the unauthenticated and loading states.
 */
export default function ProfileIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const role = session?.user?.role;

  useEffect(() => {
    if (isPending || !session?.user) return;
    router.replace(getRoleProfilePath(role));
  }, [isPending, session, role, router]);

  return (
    <section
      aria-busy="true"
      className="mx-auto w-full max-w-3xl animate-pulse px-4 py-10 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading your profile…</span>
      <div className="h-9 w-52 rounded-lg bg-ink/10" />
      <div className="mt-3 h-5 w-80 max-w-full rounded-lg bg-ink/10" />
    </section>
  );
}
