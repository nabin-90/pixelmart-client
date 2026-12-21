"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/app/components/ui/button";
import Logo from "@/app/components/layout/Logo";
import { authClient, useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/products" },
  { label: "Become a Seller", href: "/become-a-seller" },
];

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;
  const dashboardPath = getRoleDashboardPath(user?.role);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setIsOpen(false);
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

  // The mobile menu closes when a link is clicked (see the onClick handlers
  // below) or with the Escape key.
  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="PixelMart home"
          onClick={() => setIsOpen(false)}
          className="shrink-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "text-primary"
                    : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                )}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-lime-pop"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Session-aware navigation state. While the session is loading
            we reserve the space with placeholders so guests never flash
            before an authenticated user is confirmed (or vice versa). */}
        {isPending ? (
          <div aria-hidden="true" className="hidden items-center gap-2 lg:flex">
            <span className="h-10 w-28 animate-pulse rounded-full bg-ink/10" />
            <span className="h-10 w-24 animate-pulse rounded-full bg-ink/10" />
          </div>
        ) : user ? (
          <div className="hidden items-center gap-2 lg:flex">
            <span
              className="mr-1 hidden max-w-44 truncate text-sm font-semibold text-ink/60 xl:block"
              title={user.email}
            >
              {user.name || user.email}
            </span>
            <Button
              asChild
              className="h-10 rounded-full px-5 text-sm font-semibold shadow-sm"
            >
              <Link href={dashboardPath}>Dashboard</Link>
            </Button>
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
        ) : (
          <div className="hidden items-center gap-2 lg:flex">
            <Button
              asChild
              variant="ghost"
              className="h-10 rounded-full px-5 text-sm font-semibold"
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button
              asChild
              className="h-10 rounded-full px-5 text-sm font-semibold shadow-sm"
            >
              <Link href="/register">Register</Link>
            </Button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none lg:hidden"
        >
          {isOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {isOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-paper lg:hidden"
        >
          <nav
            aria-label="Mobile"
            className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6"
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "block rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                        active
                          ? "bg-white text-primary shadow-sm ring-1 ring-border"
                          : "text-ink/75 hover:bg-white hover:text-ink"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {isPending ? (
              <div
                aria-hidden="true"
                className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row"
              >
                <span className="h-11 flex-1 animate-pulse rounded-full bg-ink/10" />
                <span className="h-11 flex-1 animate-pulse rounded-full bg-ink/10" />
              </div>
            ) : user ? (
              <div className="mt-4 border-t border-border pt-4">
                <p className="px-1 pb-3 text-sm text-ink/60">
                  Signed in as{" "}
                  <span className="font-bold text-ink">
                    {user.name || user.email}
                  </span>
                  {user.role && (
                    <span className="ml-2 rounded-full bg-lime-pop/60 px-2 py-0.5 text-[11px] font-bold tracking-wide text-ink uppercase">
                      {user.role}
                    </span>
                  )}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    asChild
                    className="h-11 flex-1 rounded-full text-sm font-semibold"
                  >
                    <Link
                      href={dashboardPath}
                      onClick={() => setIsOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="h-11 flex-1 rounded-full text-sm font-semibold"
                  >
                    {isSigningOut ? "Signing out…" : "Logout"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
                <Button
                  asChild
                  variant="outline"
                  className="h-11 flex-1 rounded-full text-sm font-semibold"
                >
                  <Link href="/login" onClick={() => setIsOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button
                  asChild
                  className="h-11 flex-1 rounded-full text-sm font-semibold"
                >
                  <Link href="/register" onClick={() => setIsOpen(false)}>
                    Register
                  </Link>
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
