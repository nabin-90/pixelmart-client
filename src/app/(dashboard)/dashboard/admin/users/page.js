"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Ban,
  Eye,
  RotateCcw,
  Search,
  TriangleAlert,
  Undo2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import UserAvatar from "@/app/components/dashboard/UserAvatar";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import ConfirmStatusDialog from "@/app/components/users/ConfirmStatusDialog";
import UserDetailsDialog from "@/app/components/users/UserDetailsDialog";
import { RoleBadge, UserStatusBadge } from "@/app/components/users/UserBadges";
import { Button } from "@/app/components/ui/button";
import PaginationControls from "@/app/components/ui/PaginationControls";
import { Input } from "@/app/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { apiGet, apiGetWithPagination, apiPatch } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;
// While searching, walk every server page (50 at a time) so the
// client-side name/email filter always runs over ALL users — a
// page-local filter would hide matches and misreport counts.
const SEARCH_PAGE_SIZE = 50;

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id ?? null;

  const [nonce, setNonce] = useState(0);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({
    key: null,
    users: null,
    pagination: null,
    error: null,
  });
  const [search, setSearch] = useState("");
  const isSearching = search.trim().length > 0;

  const [actingId, setActingId] = useState(null);
  const [detailsUser, setDetailsUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const detailsRequestRef = useRef(0);

  const requestKey = isSearching
    ? `admin-users-search#${nonce}`
    : `admin-users-p${page}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading =
    !isCurrent && result.users === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const loadPage = async () => {
      const { data, pagination } = await apiGetWithPagination(
        `/admin/users?page=${page}&size=${PAGE_SIZE}`,
        { auth: true, signal: controller.signal }
      );
      return {
        users: Array.isArray(data) ? data : [],
        pagination: pagination || null,
      };
    };

    const loadAllPages = async () => {
      const all = [];
      let nextPage = 1;
      let totalPages = 1;
      while (nextPage <= totalPages) {
        const { data, pagination } = await apiGetWithPagination(
          `/admin/users?page=${nextPage}&size=${SEARCH_PAGE_SIZE}`,
          { auth: true, signal: controller.signal }
        );
        if (Array.isArray(data)) all.push(...data);
        totalPages = pagination?.totalPages ?? 1;
        nextPage += 1;
      }
      return { users: all, pagination: null };
    };

    (isSearching ? loadAllPages() : loadPage())
      .then(({ users: loaded, pagination }) => {
        if (!cancelled) {
          setResult({ key: requestKey, users: loaded, pagination, error: null });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            users: null,
            pagination: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load users.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey, isSearching, page]);

  const refresh = () => setNonce((n) => n + 1);

  const users = useMemo(() => result.users || [], [result.users]);
  // Search mode: `users` holds EVERY user (all server pages), so
  // this filter is global; results are then sliced to the current
  // client page. Browse mode: `users` is the server page itself.
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (user) =>
        (user.name || "").toLowerCase().includes(query) ||
        (user.email || "").toLowerCase().includes(query)
    );
  }, [users, search]);

  const visibleUsers = isSearching
    ? filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filteredUsers;

  const serverPagination = isCurrent ? result.pagination : null;
  const effectiveTotalCount = isSearching
    ? filteredUsers.length
    : (serverPagination?.totalCount ?? users.length);
  const effectiveTotalPages = isSearching
    ? Math.ceil(filteredUsers.length / PAGE_SIZE)
    : (serverPagination?.totalPages ?? 0);
  const isOutOfRangePage =
    !isSearching &&
    isCurrent &&
    serverPagination &&
    serverPagination.totalCount > 0 &&
    page > serverPagination.totalPages;

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const isSelf = (user) => user.id === currentUserId;

  const openDetails = (user) => {
    const requestId = ++detailsRequestRef.current;
    setDetailsUser(user);
    setSelectedRole(user.role);
    setIsLoadingDetails(true);
    apiGet(`/admin/users/${user.id}`, { auth: true })
      .then((fresh) => {
        if (detailsRequestRef.current !== requestId) return;
        setDetailsUser(fresh);
        setSelectedRole(fresh.role);
      })
      .catch((err) => {
        if (detailsRequestRef.current !== requestId) return;
        toast.error(err?.message || "Could not refresh user details.");
      })
      .finally(() => {
        if (detailsRequestRef.current === requestId) {
          setIsLoadingDetails(false);
        }
      });
  };

  const closeDetails = () => {
    if (actingId) return;
    detailsRequestRef.current += 1;
    setDetailsUser(null);
    setIsLoadingDetails(false);
  };

  const handleSaveRole = async () => {
    const user = detailsUser;
    if (!user || actingId || !selectedRole || selectedRole === user.role) {
      return;
    }
    setActingId(user.id);
    try {
      const updated = await apiPatch(
        `/admin/users/${user.id}/role`,
        { role: selectedRole },
        { auth: true }
      );
      toast.success(
        `${updated?.name || user.name || user.email} is now a ${selectedRole}.`
      );
      setDetailsUser(null);
      refresh();
    } catch (err) {
      toast.error(err?.message || "Could not update this user's role.");
    } finally {
      setActingId(null);
    }
  };

  const handleConfirmStatus = async () => {
    const user = statusTarget;
    if (!user || actingId) return;
    const action = user.status === "blocked" ? "unblock" : "block";
    setActingId(user.id);
    try {
      const updated = await apiPatch(
        `/admin/users/${user.id}/${action}`,
        {},
        { auth: true }
      );
      toast.success(
        action === "block"
          ? `${updated?.name || user.name} has been blocked.`
          : `${updated?.name || user.name} has been unblocked.`
      );
      setStatusTarget(null);
      if (detailsUser?.id === user.id) setDetailsUser(null);
      refresh();
    } catch (err) {
      toast.error(
        err?.message ||
          (action === "block"
            ? "Could not block this user."
            : "Could not unblock this user.")
      );
    } finally {
      setActingId(null);
    }
  };

  const identityLines = (user) => (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar user={user} />
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="max-w-52 truncate font-bold text-ink">
            {user.name || user.email}
          </span>
          {isSelf(user) && (
            <span className="inline-flex shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase ring-1 ring-primary/25">
              You
            </span>
          )}
        </span>
        <span className="block max-w-64 truncate text-xs text-ink/55">
          {user.email}
        </span>
      </span>
    </div>
  );

  const renderActions = (user) => {
    const self = isSelf(user);
    const blocked = user.status === "blocked";
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={actingId === user.id}
          onClick={() => openDetails(user)}
          className="h-9 rounded-full px-3.5 font-semibold"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          View
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={actingId === user.id || self}
          title={self ? "You cannot block or unblock your own account" : undefined}
          onClick={() => setStatusTarget(user)}
          className={cn(
            "h-9 rounded-full px-3.5 font-semibold",
            blocked
              ? "text-ink hover:text-ink"
              : "text-red-700 hover:bg-red-50 hover:text-red-700"
          )}
        >
          {blocked ? (
            <>
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              Unblock
            </>
          ) : (
            <>
              <Ban className="h-4 w-4" aria-hidden="true" />
              Block
            </>
          )}
        </Button>
      </div>
    );
  };

  const hasSearch = search.trim().length > 0;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">
        User Management
      </h1>
      <p className="mt-1.5 text-[15px] text-ink/60">
        Review accounts, change roles, and block or unblock access.
      </p>

      <div className="relative mt-6 max-w-xl">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink/40"
          aria-hidden="true"
        />
        <label htmlFor="admin-user-search" className="sr-only">
          Search users by name or email
        </label>
        <Input
          id="admin-user-search"
          type="search"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search by name or email…"
          className="h-12 rounded-full border-ink/15 bg-white pr-11 pl-12 shadow-sm focus-visible:border-primary focus-visible:ring-primary/25"
        />
        {hasSearch && (
          <button
            type="button"
            onClick={() => handleSearchChange("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-6">
        {isInitialLoading ? (
          <ListSkeleton rows={5} />
        ) : result.error && isCurrent ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load users"
              description={result.error.message}
            >
              {result.error.status === 401 ? (
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/login?callbackURL=%2Fdashboard%2Fadmin%2Fusers">
                    Log in again
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={refresh}
                  className="h-11 rounded-full px-6 font-bold"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </Button>
              )}
            </EmptyState>
          </div>
        ) : isOutOfRangePage ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={Users}
              title="That page doesn't exist"
              description={`There are ${serverPagination.totalCount} users across ${effectiveTotalPages} pages. Head back to the first page.`}
            >
              <Button
                type="button"
                onClick={() => setPage(1)}
                className="h-11 rounded-full px-6 font-bold"
              >
                Go to page 1
              </Button>
            </EmptyState>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={Users}
              title="No users yet"
              description="Accounts will appear here once someone registers."
            />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={Search}
              title="No matching users"
              description={`No users match “${search.trim()}”. Try a different name or email.`}
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSearchChange("")}
                className="h-11 rounded-full px-6 font-semibold"
              >
                Clear search
              </Button>
            </EmptyState>
          </div>
        ) : (
          <div
            aria-busy={!isCurrent}
            className={!isCurrent ? "opacity-60 transition-opacity" : ""}
          >
            <p className="mb-4 text-sm font-medium text-ink/55" aria-live="polite">
              {isSearching ? (
                <>
                  {effectiveTotalCount}{" "}
                  {effectiveTotalCount === 1 ? "matching user" : "matching users"}{" "}
                  for “<span className="font-semibold text-ink">{search.trim()}</span>”
                  {!isCurrent && " — updating…"}
                </>
              ) : (
                <>
                  Showing{" "}
                  {effectiveTotalCount === 0
                    ? 0
                    : (page - 1) * PAGE_SIZE + 1}
                  –
                  {Math.min(page * PAGE_SIZE, effectiveTotalCount)} of{" "}
                  {effectiveTotalCount}{" "}
                  {effectiveTotalCount === 1 ? "user" : "users"}
                  {!isCurrent && " — updating…"}
                </>
              )}
            </p>
            <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
                    <th scope="col" className="px-5 py-3.5">User</th>
                    <th scope="col" className="px-5 py-3.5">Role</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Registered</th>
                    <th scope="col" className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((user) => (
                    <tr key={user.id} className="border-b border-ink/8 last:border-0">
                      <td className="px-5 py-3.5">{identityLines(user)}</td>
                      <td className="px-5 py-3.5">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-5 py-3.5">
                        <UserStatusBadge status={user.status} />
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">{renderActions(user)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 lg:hidden">
              {visibleUsers.map((user) => (
                <article
                  key={user.id}
                  className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    {identityLines(user)}
                    <UserStatusBadge status={user.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
                    <span className="flex items-center gap-2 text-sm">
                      <RoleBadge role={user.role} />
                      <span className="font-medium text-ink/50">
                        {formatDate(user.createdAt)}
                      </span>
                    </span>
                    {renderActions(user)}
                  </div>
                </article>
              ))}
            </div>

            <PaginationControls
              page={page}
              totalPages={effectiveTotalPages}
              onPageChange={setPage}
              disabled={!isCurrent}
              ariaLabel="User pages"
            />
          </div>
        )}
      </div>

      {detailsUser && (
        <UserDetailsDialog
          user={detailsUser}
          isSelf={isSelf(detailsUser)}
          isLoadingDetails={isLoadingDetails}
          selectedRole={selectedRole}
          onRoleSelect={setSelectedRole}
          onSaveRole={handleSaveRole}
          onToggleStatus={() => setStatusTarget(detailsUser)}
          isActing={actingId === detailsUser.id}
          onClose={closeDetails}
        />
      )}

      <ConfirmStatusDialog
        open={Boolean(statusTarget)}
        userName={statusTarget?.name || statusTarget?.email || ""}
        action={statusTarget?.status === "blocked" ? "unblock" : "block"}
        isPending={actingId != null && statusTarget?.id === actingId}
        onConfirm={handleConfirmStatus}
        onCancel={() => setStatusTarget(null)}
      />
    </section>
  );
}
