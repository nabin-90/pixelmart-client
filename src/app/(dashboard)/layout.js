"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  LockKeyhole,
  LogOut,
  Menu,
  ShieldAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";

import DashboardNav from "@/app/components/dashboard/DashboardNav";
import UserAvatar from "@/app/components/dashboard/UserAvatar";
import Logo from "@/app/components/layout/Logo";
import { Button } from "@/app/components/ui/button";
import { authClient, useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import {
  getActiveNavLabel,
  getDashboardNav,
  requiredRoleForPath,
} from "@/lib/dashboard-navigation";
import { cn } from "@/lib/utils";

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

function RoleBadge({ role }) {
  if (!role) return null;
  return (
    <span className="inline-flex rounded-full bg-lime-pop/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
      {role}
    </span>
  );
}

function UserIdentity({ user, compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar user={user} size={compact ? "sm" : "md"} />
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-ink">
          {user.name || user.email}
        </p>
        <p className="truncate text-xs text-ink/55">{user.email}</p>
      </div>
      <RoleBadge role={user.role} />
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;
  const [isSigningOut, setIsSigningOut] = useState(false);
  // The drawer is open only for the path it was opened on, so any
  // navigation closes it without an effect.
  const [drawerPath, setDrawerPath] = useState(null);
  const isDrawerOpen = drawerPath !== null && drawerPath === (pathname || "");
  const setIsDrawerOpen = (open) =>
    setDrawerPath(open ? pathname || "" : null);

  const requiredRole = requiredRoleForPath(pathname || "");
  const navItems = getDashboardNav(user?.role);
  const activeLabel = getActiveNavLabel(navItems, pathname || "");

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setIsDrawerOpen(false);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Could not sign out. Please try again.");
      } else {
        toast.success("You have been signed out.");
        router.replace("/");
      }
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      router.refresh();
      setIsSigningOut(false);
    }
  };

  // Drawer affordances: Escape to close, and lock body scroll while open.
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerPath(null);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isDrawerOpen]);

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

  if (user.status === "blocked") {
    return (
      <StateCard
        icon={ShieldAlert}
        title="Account blocked"
        description="This account has been blocked by an administrator. Dashboard access and profile updates are disabled while blocked — you can still sign out safely below."
      >
        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="h-11 rounded-full px-6 font-semibold"
        >
          {isSigningOut ? "Signing out…" : "Logout"}
        </Button>
        <Button asChild className="h-11 rounded-full px-6 font-bold">
          <Link href="/">Go home</Link>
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

  const logoutButton = (className = "") => (
    <Button
      type="button"
      variant="outline"
      onClick={handleSignOut}
      disabled={isSigningOut}
      aria-label={isSigningOut ? "Signing out" : "Logout"}
      className={cn(
        "h-10 rounded-full px-5 text-sm font-semibold",
        className
      )}
    >
      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden min-[400px]:inline">
        {isSigningOut ? "Signing out…" : "Logout"}
      </span>
    </Button>
  );

  return (
    <div className="flex min-h-full flex-1 bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-border bg-paper lg:flex">
        <div className="px-6 pt-6 pb-2">
          <Link
            href="/"
            aria-label="PixelMart home"
            className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Logo />
          </Link>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4">
          <DashboardNav items={navItems} pathname={pathname || ""} />
        </div>
        <div className="mt-auto space-y-4 border-t border-border px-5 py-5">
          <UserIdentity user={user} />
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink/60 transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none rounded"
          >
            View storefront
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {logoutButton("w-full bg-white")}
        </div>
      </aside>

      {/* Mobile drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsDrawerOpen(false)}
            className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
          />
          <div
            id="dashboard-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col bg-paper shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-2">
              <Link
                href="/"
                aria-label="PixelMart home"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <Logo />
              </Link>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="border-b border-border px-5 py-4">
              <UserIdentity user={user} />
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <DashboardNav
                items={navItems}
                pathname={pathname || ""}
                onNavigate={() => setIsDrawerOpen(false)}
                ariaLabel="Dashboard mobile"
              />
            </div>
            <div className="space-y-3 border-t border-border px-5 py-5">
              <Link
                href="/products"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-ink/60 transition-colors hover:text-primary rounded focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
              >
                View storefront
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              {logoutButton("w-full bg-white")}
            </div>
          </div>
        </div>
      )}

      {/* Content column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-border bg-paper/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-expanded={isDrawerOpen}
                aria-controls="dashboard-drawer"
                aria-label="Open navigation menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none lg:hidden"
              >
                <Menu className="h-6 w-6" aria-hidden="true" />
              </button>
              <Link
                href="/"
                aria-label="PixelMart home"
                className="shrink-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60 lg:hidden [&>span:last-child]:text-[1.05rem] min-[400px]:[&>span:last-child]:text-[1.35rem]"
              >
                <Logo />
              </Link>
              <p className="hidden min-w-0 items-center gap-2 lg:flex">
                <span className="text-sm font-semibold tracking-wide text-ink/45 uppercase">
                  Dashboard
                </span>
                <span aria-hidden="true" className="text-ink/30">
                  /
                </span>
                <span className="truncate text-sm font-bold text-ink">
                  {activeLabel}
                </span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="hidden sm:block">
                <UserIdentity user={user} compact />
              </div>
              <div className="sm:hidden">
                <UserAvatar user={user} size="sm" />
              </div>
              {logoutButton("h-11 min-w-11 justify-center px-3 min-[400px]:px-5 lg:hidden")}
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
