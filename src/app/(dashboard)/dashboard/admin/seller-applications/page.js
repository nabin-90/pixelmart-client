"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ClipboardList,
  Eye,
  Loader2,
  RotateCcw,
  TriangleAlert,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import UserAvatar from "@/app/components/dashboard/UserAvatar";
import EmptyState from "@/app/components/products/EmptyState";
import { ListSkeleton } from "@/app/components/products/LoadingSkeleton";
import { Button } from "@/app/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 ring-amber-600/25",
  approved: "bg-lime-pop/50 text-ink ring-lime-pop",
  rejected: "bg-red-100 text-red-700 ring-red-600/25",
};

function ApplicationStatusBadge({ status }) {
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ring-1",
        STATUS_STYLES[status] || STATUS_STYLES.pending
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

function applicantName(application) {
  return (
    application?.applicant?.name || application?.applicant?.email || "Applicant"
  );
}

function useDialogLock(open, isPending, onClose) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isPending) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, isPending, onClose]);
}

function DialogShell({ titleId, labelledBy, children, onClose, isPending }) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isPending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId || labelledBy}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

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

export default function AdminSellerApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({
    key: null,
    applications: null,
    error: null,
  });

  const [actingId, setActingId] = useState(null);
  const [detailsApplication, setDetailsApplication] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const detailsRequestRef = useRef(0);

  const requestKey = `${statusFilter}#${nonce}`;
  const isCurrent = result.key === requestKey;
  const isInitialLoading =
    !isCurrent && result.applications === null;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const path =
      statusFilter === "all"
        ? "/admin/seller-applications"
        : `/admin/seller-applications?status=${encodeURIComponent(statusFilter)}`;
    apiGet(path, { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            applications: Array.isArray(data) ? data : [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            applications: null,
            error: {
              status: err?.status ?? 0,
              message: err?.message || "Could not load seller applications.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey, statusFilter]);

  const refresh = () => setNonce((n) => n + 1);

  useDialogLock(Boolean(detailsApplication), actingId === detailsApplication?.id, () =>
    setDetailsApplication(null)
  );
  useDialogLock(Boolean(approveTarget), actingId === approveTarget?.id, () =>
    setApproveTarget(null)
  );
  useDialogLock(Boolean(rejectTarget), actingId === rejectTarget?.id, () =>
    setRejectTarget(null)
  );

  const openDetails = (application) => {
    const requestId = ++detailsRequestRef.current;
    setDetailsApplication(application);
    setIsLoadingDetails(true);
    apiGet(`/admin/seller-applications/${application.id}`, { auth: true })
      .then((fresh) => {
        if (detailsRequestRef.current !== requestId) return;
        setDetailsApplication(fresh);
      })
      .catch((err) => {
        if (detailsRequestRef.current !== requestId) return;
        toast.error(err?.message || "Could not refresh application details.");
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
    setDetailsApplication(null);
    setIsLoadingDetails(false);
  };

  const runAction = async (application, action, successMessage) => {
    if (actingId) return false;
    setActingId(application.id);
    try {
      const updated = await action();
      toast.success(successMessage(updated));
      refresh();
      return true;
    } catch (err) {
      toast.error(err?.message || "Action failed. Please try again.");
      // State conflicts (already reviewed / gone) mean the row is
      // stale — refresh so the list reflects the server truth.
      if (err?.status === 404 || err?.status === 409) refresh();
      return false;
    } finally {
      setActingId(null);
    }
  };

  const handleApprove = async () => {
    const target = approveTarget;
    if (!target) return;
    const succeeded = await runAction(
      target,
      () =>
        apiPatch(
          `/admin/seller-applications/${target.id}/approve`,
          {},
          { auth: true }
        ),
      (updated) =>
        `${updated?.applicant?.name || applicantName(target)} approved as a seller.`
    );
    if (succeeded) {
      setApproveTarget(null);
      if (detailsApplication?.id === target.id) setDetailsApplication(null);
    }
  };

  const openReject = (application) => {
    setRejectTarget(application);
    setRejectReason("");
    setRejectError("");
  };

  const handleConfirmReject = async () => {
    const target = rejectTarget;
    if (!target) return;
    if (!rejectReason.trim()) {
      setRejectError("A rejection reason is required.");
      return;
    }
    const succeeded = await runAction(
      target,
      () =>
        apiPatch(
          `/admin/seller-applications/${target.id}/reject`,
          { reason: rejectReason.trim() },
          { auth: true }
        ),
      (updated) =>
        `${updated?.applicant?.name || applicantName(target)}'s application rejected.`
    );
    if (!succeeded) return;
    setRejectTarget(null);
    setRejectReason("");
    if (detailsApplication?.id === target.id) setDetailsApplication(null);
  };

  const identityLines = (application) => {
    const applicant = application.applicant;
    return (
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar user={applicant} />
        <span className="min-w-0">
          <span className="block max-w-52 truncate font-bold text-ink">
            {applicant
              ? applicant.name || applicant.email
              : "Deleted account"}
          </span>
          <span className="block max-w-64 truncate text-xs text-ink/55">
            {applicant?.email || "Applicant no longer exists"}
          </span>
        </span>
      </div>
    );
  };

  const renderActions = (application) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={actingId === application.id}
        onClick={() => openDetails(application)}
        className="h-9 rounded-full px-3.5 font-semibold"
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        View
      </Button>
      {application.status === "pending" && (
        <>
          <Button
            type="button"
            size="sm"
            disabled={actingId === application.id}
            onClick={() => setApproveTarget(application)}
            className="h-9 rounded-full px-3.5 font-bold"
          >
            {actingId === application.id ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            Approve
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={actingId === application.id}
            onClick={() => openReject(application)}
            className="h-9 rounded-full px-3.5 font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Reject
          </Button>
        </>
      )}
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">
        Seller Applications
      </h1>
      <p className="mt-1.5 text-[15px] text-ink/60">
        Review buyer applications to sell. Approving promotes the applicant
        to a seller account.
      </p>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter by status"
      >
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={statusFilter === filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={cn(
              "h-10 rounded-full px-4.5 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none",
              statusFilter === filter.value
                ? "bg-ink text-paper shadow-sm"
                : "border border-ink/15 bg-white text-ink/65 hover:border-ink/30 hover:text-ink"
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isInitialLoading ? (
          <ListSkeleton rows={5} />
        ) : result.error && isCurrent ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={TriangleAlert}
              title="Couldn't load applications"
              description={result.error.message}
            >
              {result.error.status === 401 ? (
                <Button asChild className="h-11 rounded-full px-6 font-bold">
                  <Link href="/login?callbackURL=%2Fdashboard%2Fadmin%2Fseller-applications">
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
        ) : result.applications && result.applications.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white">
            <EmptyState
              icon={ClipboardList}
              title="No applications here"
              description={
                statusFilter === "all"
                  ? "No seller applications have been submitted yet."
                  : `No applications with status “${statusFilter}”.`
              }
            />
          </div>
        ) : (
          <div
            aria-busy={!isCurrent}
            className={!isCurrent ? "opacity-60 transition-opacity" : ""}
          >
            <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white shadow-sm lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 bg-sand/60 text-xs font-bold tracking-wide text-ink/55 uppercase">
                    <th scope="col" className="px-5 py-3.5">Applicant</th>
                    <th scope="col" className="px-5 py-3.5">Store</th>
                    <th scope="col" className="px-5 py-3.5">Application note</th>
                    <th scope="col" className="px-5 py-3.5">Status</th>
                    <th scope="col" className="px-5 py-3.5">Submitted</th>
                    <th scope="col" className="px-5 py-3.5">Reviewed</th>
                    <th scope="col" className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {result.applications.map((application) => (
                    <tr
                      key={application.id}
                      className="border-b border-ink/8 last:border-0"
                    >
                      <td className="px-5 py-3.5">{identityLines(application)}</td>
                      <td className="max-w-52 px-5 py-3.5">
                        <span className="block truncate font-semibold text-ink">
                          {application.storeName || "—"}
                        </span>
                        {application.storeDescription && (
                          <span className="mt-0.5 line-clamp-1 block text-xs text-ink/55">
                            {application.storeDescription}
                          </span>
                        )}
                      </td>
                      <td className="max-w-56 px-5 py-3.5 text-ink/65">
                        <span className="line-clamp-2">
                          {application.applicationNote || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <ApplicationStatusBadge status={application.status} />
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                        {formatDate(application.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink/60">
                        {application.reviewedAt
                          ? formatDate(application.reviewedAt)
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5">{renderActions(application)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 lg:hidden">
              {result.applications.map((application) => (
                <article
                  key={application.id}
                  className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    {identityLines(application)}
                    <ApplicationStatusBadge status={application.status} />
                  </div>
                  {(application.storeName || application.storeDescription) && (
                    <p className="mt-3 text-sm leading-relaxed text-ink/65">
                      {application.storeName && (
                        <strong className="font-bold text-ink">
                          {application.storeName}
                        </strong>
                      )}
                      {application.storeDescription &&
                        (application.storeName ? " — " : "") +
                          application.storeDescription}
                    </p>
                  )}
                  {application.applicationNote && (
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink/65">
                      {application.applicationNote}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
                    <span className="text-sm text-ink/55">
                      {formatDate(application.createdAt)}
                      {application.reviewedAt &&
                        ` · Reviewed ${formatDate(application.reviewedAt)}`}
                    </span>
                    {renderActions(application)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {detailsApplication && (
        <DialogShell
          titleId="application-details-title"
          isPending={actingId === detailsApplication.id}
          onClose={closeDetails}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <UserAvatar user={detailsApplication.applicant} size="lg" />
              <div className="min-w-0">
                <h2
                  id="application-details-title"
                  className="truncate text-xl font-extrabold tracking-tight text-ink"
                >
                  {applicantName(detailsApplication)}
                </h2>
                <p className="truncate text-sm text-ink/55">
                  {detailsApplication.applicant?.email ||
                    "Applicant no longer exists"}
                </p>
                <div className="mt-2">
                  <ApplicationStatusBadge status={detailsApplication.status} />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={closeDetails}
              disabled={actingId === detailsApplication.id}
              aria-label="Close application details"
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
            <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-ink/8 pt-5 sm:grid-cols-2">
              <DetailRow label="Submitted">
                {formatDate(detailsApplication.createdAt)}
              </DetailRow>
              <DetailRow label="Reviewed">
                {detailsApplication.reviewedAt
                  ? formatDate(detailsApplication.reviewedAt)
                  : "Not reviewed yet"}
              </DetailRow>
              <div className="sm:col-span-2">
                <DetailRow label="Applicant bio">
                  {detailsApplication.applicant?.bio || "Not provided"}
                </DetailRow>
              </div>
              <div className="sm:col-span-2">
                <DetailRow label="Store name">
                  {detailsApplication.storeName || "Not provided"}
                </DetailRow>
              </div>
              <div className="sm:col-span-2">
                <DetailRow label="Store description">
                  {detailsApplication.storeDescription || "Not provided"}
                </DetailRow>
              </div>
              <div className="sm:col-span-2">
                <DetailRow label="Application note">
                  {detailsApplication.applicationNote || "No note provided"}
                </DetailRow>
              </div>
              {detailsApplication.status === "rejected" && (
                <div className="sm:col-span-2">
                  <DetailRow label="Rejection reason">
                    {detailsApplication.rejectionReason || "No reason provided"}
                  </DetailRow>
                </div>
              )}
            </dl>
          )}
        </DialogShell>
      )}

      {approveTarget && (
        <DialogShell
          titleId="approve-application-title"
          isPending={actingId === approveTarget.id}
          onClose={() => setApproveTarget(null)}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-pop/50 text-ink">
            <Check className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2
            id="approve-application-title"
            className="mt-4 text-xl font-extrabold tracking-tight text-ink"
          >
            Approve this application?
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/65">
            <strong className="font-bold text-ink">
              {applicantName(approveTarget)}
            </strong>{" "}
            will be promoted to a seller account immediately and can start
            submitting products for review.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setApproveTarget(null)}
              disabled={actingId === approveTarget.id}
              autoFocus
              className="h-11 rounded-full px-6 font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleApprove}
              disabled={actingId === approveTarget.id}
              className="h-11 rounded-full px-6 font-bold shadow-sm"
            >
              {actingId === approveTarget.id ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Approving…
                </>
              ) : (
                "Approve application"
              )}
            </Button>
          </div>
        </DialogShell>
      )}

      {rejectTarget && (
        <DialogShell
          titleId="reject-application-title"
          isPending={actingId === rejectTarget.id}
          onClose={() => setRejectTarget(null)}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
            <XCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2
            id="reject-application-title"
            className="mt-4 text-xl font-extrabold tracking-tight text-ink"
          >
            Reject this application?
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/65">
            <strong className="font-bold text-ink">
              {applicantName(rejectTarget)}
            </strong>{" "}
            will see this reason and can submit a new application afterwards.
            It is required.
          </p>
          <div className="mt-5">
            <label
              htmlFor="reject-application-reason"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              Rejection reason
            </label>
            <textarea
              id="reject-application-reason"
              rows={4}
              autoFocus
              value={rejectReason}
              disabled={actingId === rejectTarget.id}
              onChange={(e) => {
                setRejectReason(e.target.value);
                setRejectError("");
              }}
              placeholder="Explain what the applicant should address…"
              aria-invalid={Boolean(rejectError)}
              className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:opacity-50 md:text-sm"
            />
            {rejectError && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                {rejectError}
              </p>
            )}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectTarget(null)}
              disabled={actingId === rejectTarget.id}
              className="h-11 rounded-full px-6 font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={actingId === rejectTarget.id || !rejectReason.trim()}
              onClick={handleConfirmReject}
              className="h-11 rounded-full bg-destructive px-6 font-semibold text-white shadow-sm hover:bg-destructive/90"
            >
              {actingId === rejectTarget.id ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Rejecting…
                </>
              ) : (
                "Reject application"
              )}
            </Button>
          </div>
        </DialogShell>
      )}
    </section>
  );
}
