"use client";

import Link from "next/link";
import {
  ClipboardList,
  LayoutDashboard,
  Package,
  PackagePlus,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  UserRound,
  Users,
} from "lucide-react";

import { getActiveNavHref } from "@/lib/dashboard-navigation";
import { cn } from "@/lib/utils";

const NAV_ICONS = {
  overview: LayoutDashboard,
  profile: UserRound,
  products: Package,
  "add-product": PackagePlus,
  users: Users,
  "seller-application": ClipboardList,
  "seller-applications": ClipboardList,
  cart: ShoppingCart,
  orders: Receipt,
};

function navIconFor(item) {
  if (NAV_ICONS[item.id]) return NAV_ICONS[item.id];
  if (item.href.includes("/admin")) return ShieldCheck;
  return LayoutDashboard;
}

/**
 * Dashboard navigation list shared by the desktop sidebar and the
 * mobile drawer. Items come from the reusable role configuration in
 * lib/dashboard-navigation — no dead links are rendered here because
 * the configuration only lists implemented pages.
 */
export default function DashboardNav({
  items,
  pathname,
  onNavigate,
  ariaLabel = "Dashboard",
}) {
  const activeHref = getActiveNavHref(items, pathname);

  return (
    <nav aria-label={ariaLabel}>
      <ul className="space-y-1">
        {items.map((item) => {
          const Icon = navIconFor(item);
          const active = item.href === activeHref;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none",
                  active
                    ? "bg-white text-primary shadow-sm ring-1 ring-ink/10"
                    : "text-ink/70 hover:bg-white/70 hover:text-ink"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1/2 -left-0 h-5 w-1 -translate-y-1/2 rounded-full bg-lime-pop transition-opacity",
                    active ? "opacity-100" : "opacity-0"
                  )}
                />
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    active
                      ? "text-primary"
                      : "text-ink/40 group-hover:text-ink/70"
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
