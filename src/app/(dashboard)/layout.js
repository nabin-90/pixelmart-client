"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LockKeyhole, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import Logo from "@/app/components/layout/Logo";
import { Button } from "@/app/components/ui/button";
import { authClient, useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";

function requiredRoleForPath(pathname) {
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/seller")) return "seller";
  return null;
}

function StateCard({ icon: Icon, title, description, children }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="w-full max-w-md rounded-2xl border border-ink/10 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand text-primary">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/60">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </main>
  );
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;
  const [isSigningOut, setIsSigningOut] = useState(false);

  const requiredRole = requiredRoleForPath(pathname || "");

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message || "Could not sign out. Please try again.");
    } else {
      toast.success("You have been signed out.");
      router.replace("/");
    }
    router.refresh();
    setIsSigningOut(false);
  };

  if (isPending) {
    return (
      <div
        aria-busy="true"
        className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-24"
      >
        <Logo />
        <div className="h-4 w-52 animate-pulse rounded-full bg-ink/10" />
        <div className="h-4 w-36 animate-pulse rounded-full bg-ink/10" />
      </div>
    );
  }

  if (!user) {
    const callback = encodeURIComponent(pathname || "/dashboard");
    return (
      <StateCard
        icon={LockKeyhole}
        title="Log in required"
        description="This page needs an account. Log in (or create one) and you'll be brought right back here."
      >
        <Button asChild className="h-11 rounded-full px-6 font-bold">
          <Link href={`/login?callbackURL=${callback}`}>Log In</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full px-6 font-semibold">
          <Link href={`/register?callbackURL=${callback}`}>Register</Link>
        </Button>
      </StateCard>
    );
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <StateCard
        icon={ShieldAlert}
        title="Access restricted"
        description={`Only ${requiredRole} accounts can access this page. Your account role is “${user.role || "buyer"}”.`}
      >
        <Button asChild className="h-11 rounded-full px-6 font-bold">
          <Link href={getRoleDashboardPath(user.role)}>Go to my dashboard</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full px-6 font-semibold">
          <Link href="/">Go home</Link>
        </Button>
      </StateCard>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <header className="border-b border-border bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="PixelMart home"
            className="shrink-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-44 truncate text-sm font-semibold text-ink/60 sm:block">
              {user.name || user.email}
            </span>
            {user.role && (
              <span className="rounded-full bg-lime-pop/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink uppercase">
                {user.role}
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="h-10 rounded-full px-5 text-sm font-semibold"
            >
              {isSigningOut ? "Signing out…" : "Logout"}
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
