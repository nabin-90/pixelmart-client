/**
 * Shared dashboard navigation configuration.
 * Pure data + helpers with no server-only imports, safe to use from
 * client and server components alike. Every href below points at a
 * page that is actually implemented — no placeholder links.
 */

const DASHBOARD_NAVIGATION = {
  buyer: [
    { id: "overview", label: "Overview", href: "/dashboard/buyer" },
    { id: "cart", label: "Cart", href: "/dashboard/buyer/cart" },
    { id: "orders", label: "Orders", href: "/dashboard/buyer/orders" },
    { id: "reviews", label: "My Reviews", href: "/dashboard/buyer/reviews" },
    {
      id: "seller-application",
      label: "Seller Application",
      href: "/dashboard/buyer/seller-application",
    },
    { id: "profile", label: "Profile", href: "/dashboard/buyer/profile" },
  ],
  seller: [
    { id: "overview", label: "Overview", href: "/dashboard/seller" },
    { id: "products", label: "My Products", href: "/dashboard/seller/products" },
    {
      id: "add-product",
      label: "Add Product",
      href: "/dashboard/seller/products/add",
    },
    { id: "reviews", label: "Product Reviews", href: "/dashboard/seller/reviews" },
    { id: "sales", label: "Sales", href: "/dashboard/seller/sales" },
    { id: "earnings", label: "Earnings", href: "/dashboard/seller/earnings" },
    { id: "profile", label: "Profile", href: "/dashboard/seller/profile" },
  ],
  admin: [
    { id: "overview", label: "Overview", href: "/dashboard/admin" },
    {
      id: "products",
      label: "Product Management",
      href: "/dashboard/admin/products",
    },
    { id: "users", label: "Users", href: "/dashboard/admin/users" },
    {
      id: "seller-applications",
      label: "Seller Applications",
      href: "/dashboard/admin/seller-applications",
    },
    { id: "sellers", label: "Sellers", href: "/dashboard/admin/sellers" },
    { id: "reviews", label: "Review Moderation", href: "/dashboard/admin/reviews" },
    { id: "orders", label: "Orders", href: "/dashboard/admin/orders" },
    { id: "payments", label: "Payments", href: "/dashboard/admin/payments" },
    { id: "profile", label: "Profile", href: "/dashboard/admin/profile" },
  ],
};

/**
 * Navigation items for a role. Unknown/missing roles fall back to the
 * buyer navigation (every new account starts as a buyer).
 */
export function getDashboardNav(role) {
  return DASHBOARD_NAVIGATION[role] ?? DASHBOARD_NAVIGATION.buyer;
}

/**
 * Role-specific profile path for a verified session role.
 */
export function getRoleProfilePath(role) {
  const profileItem = getDashboardNav(role).find(
    (item) => item.id === "profile"
  );
  return profileItem ? profileItem.href : "/dashboard/buyer/profile";
}

/**
 * Role required to access a dashboard path, or null when any signed-in
 * account may access it (e.g. the bare /dashboard redirect).
 * Role-specific segments are strict: buyers only under /dashboard/buyer,
 * sellers only under /dashboard/seller, admins only under
 * /dashboard/admin. The dashboard layout enforces this; the Express
 * API independently enforces the same roles for data access.
 */
export function requiredRoleForPath(pathname) {
  if (!pathname) return null;
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/seller")) return "seller";
  if (pathname.startsWith("/dashboard/buyer")) return "buyer";
  return null;
}

/**
 * Href of the active navigation item for a pathname. The longest
 * matching href wins so that, e.g., "Add Product"
 * (/dashboard/seller/products/add) is active instead of
 * "My Products" (/dashboard/seller/products) on the add page, while
 * "My Products" still covers nested edit pages.
 */
export function getActiveNavHref(items, pathname) {
  if (!pathname) return null;
  let activeHref = null;
  for (const item of items) {
    const matches =
      pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (matches && (!activeHref || item.href.length > activeHref.length)) {
      activeHref = item.href;
    }
  }
  return activeHref;
}

/**
 * Label of the navigation item active for a pathname, for the topbar.
 */
export function getActiveNavLabel(items, pathname) {
  const activeHref = getActiveNavHref(items, pathname);
  const item = items.find((entry) => entry.href === activeHref);
  return item ? item.label : "Dashboard";
}
