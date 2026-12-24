// Dedicated /dashboard/admin/sellers route (assignment-required
// URL). Seller applications — review, approve (promotes the user
// to role "seller" server-side), and reject with reason — are
// fully implemented by the existing Seller Applications page and
// its admin APIs; this route re-exports that implementation
// instead of duplicating logic.
export { default } from "../seller-applications/page";
