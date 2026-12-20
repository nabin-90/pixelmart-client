"use client";

import { useEffect } from "react";
import { Ban, Loader2, Save, Undo2, X } from "lucide-react";

import UserAvatar from "@/app/components/dashboard/UserAvatar";
import { RoleBadge, UserStatusBadge } from "@/app/components/users/UserBadges";
import { Button } from "@/app/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = ["buyer", "seller", "admin"];

function DetailRow({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[15px] font-semibold break-words text-ink">
        {children}
      </dd>
    </div>
  );
}

/**
 * Admin view of a single user plus the role-change and
 * block/unblock actions. All mutations go through the page-level
 * handlers (authenticated API client); this component is purely
 * presentational and never decides authorization — the server does.
 */
export default function UserDetailsDialog({
  user,
  isSelf = false,
  isLoadingDetails = false,
  selectedRole,
  onRoleSelect,
  onSaveRole,
  onToggleStatus,
  isActing = false,
  onClose,
}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isActing) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isActing, onClose]);

  if (!user) return null;

  const isBlocked = user.status === "blocked";
  const roleChanged = selectedRole !== user.role;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isActing) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar user={user} size="lg" />
            <div className="min-w-0">
              <h2
                id="user-details-title"
                className="truncate text-xl font-extrabold tracking-tight text-ink"
              >
                {user.name || user.email}
              </h2>
              <p className="truncate text-sm text-ink/55">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <RoleBadge role={user.role} />
                <UserStatusBadge status={user.status} />
                {isSelf && (
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary uppercase ring-1 ring-primary/25">
                    You
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isActing}
            aria-label="Close user details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {isLoadingDetails ? (
          <div aria-busy="true" className="mt-6 animate-pulse space-y-3">
            <div className="h-4 w-2/3 rounded-md bg-ink/10" />
            <div className="h-4 w-1/2 rounded-md bg-ink/10" />
            <div className="h-4 w-3/4 rounded-md bg-ink/10" />
          </div>
        ) : (
          <>
            <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-ink/8 pt-5 sm:grid-cols-2">
              <DetailRow label="Email">{user.email || "—"}</DetailRow>
              <DetailRow label="Registered">{formatDate(user.createdAt)}</DetailRow>
              <DetailRow label="Last updated">{formatDate(user.updatedAt)}</DetailRow>
              <DetailRow label="Email verified">
                {user.emailVerified ? "Verified" : "Not verified"}
              </DetailRow>
              <DetailRow label="Phone">{user.phone || "Not provided"}</DetailRow>
              <DetailRow label="Bio">{user.bio || "Not provided"}</DetailRow>
            </dl>

            <div className="mt-7 border-t border-ink/8 pt-5">
              <h3 className="text-sm font-bold tracking-wide text-ink uppercase">
                Role
              </h3>
              <div
                className="mt-3 flex flex-wrap gap-2"
                role="radiogroup"
                aria-label="Select a new role"
              >
                {ROLE_OPTIONS.map((role) => {
                  const selected = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isActing || isSelf}
                      title={
                        isSelf
                          ? "You cannot change your own role"
                          : undefined
                      }
                      onClick={() => onRoleSelect(role)}
                      className={cn(
                        "h-10 rounded-full px-4.5 text-sm font-bold capitalize transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                        selected
                          ? "bg-ink text-paper shadow-sm"
                          : "border border-ink/15 bg-white text-ink/65 hover:border-ink/30 hover:text-ink"
                      )}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
              {isSelf ? (
                <p className="mt-2.5 text-sm text-ink/55">
                  You cannot change your own role. Ask another administrator
                  to make this change.
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  disabled={isActing || isSelf || !roleChanged}
                  onClick={onSaveRole}
                  className="h-10 rounded-full px-5 text-sm font-bold shadow-sm"
                >
                  {isActing && roleChanged ? (
                    <>
                      <Loader2 className="animate-spin" aria-hidden="true" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save aria-hidden="true" />
                      Save Role
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isActing || isSelf}
                  title={
                    isSelf
                      ? "You cannot block or unblock your own account"
                      : undefined
                  }
                  onClick={onToggleStatus}
                  className={cn(
                    "h-10 rounded-full px-5 text-sm font-semibold",
                    !isBlocked &&
                      "text-red-700 hover:bg-red-50 hover:text-red-700"
                  )}
                >
                  {isBlocked ? (
                    <>
                      <Undo2 aria-hidden="true" />
                      Unblock User
                    </>
                  ) : (
                    <>
                      <Ban aria-hidden="true" />
                      Block User
                    </>
                  )}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
