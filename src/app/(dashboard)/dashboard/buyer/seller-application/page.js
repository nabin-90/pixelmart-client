"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Clock,
  RotateCcw,
  Send,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { OverviewHeader } from "@/app/components/dashboard/DashboardCards";
import EmptyState from "@/app/components/products/EmptyState";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { useSession } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/auth-redirect";
import { apiGet, apiPost } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const STORE_NAME_MAX_LENGTH = 120;
const STORE_DESCRIPTION_MAX_LENGTH = 500;
const NOTE_MAX_LENGTH = 500;
const APPLICATION_CALLBACK = "/dashboard/buyer/seller-application";

const textareaClassName =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
const inputClassName =
  "h-12 rounded-xl border-ink/15 bg-white px-4 shadow-none focus-visible:border-primary focus-visible:ring-primary/25";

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
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase ring-1",
        STATUS_STYLES[status] || STATUS_STYLES.pending
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

function ApplicationForm({
  onSubmitted,
  isReapply = false,
  initialStoreName = "",
  initialStoreDescription = "",
  initialNote = "",
}) {
  const [storeName, setStoreName] = useState(initialStoreName);
  const [storeDescription, setStoreDescription] = useState(
    initialStoreDescription
  );
  const [note, setNote] = useState(initialNote);
  const [storeNameError, setStoreNameError] = useState("");
  const [storeDescriptionError, setStoreDescriptionError] = useState("");
  const [noteError, setNoteError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError("");

    const trimmedStoreName = storeName.trim();
    const trimmedStoreDescription = storeDescription.trim();
    const trimmed = note.trim();
    let hasError = false;

    if (!trimmedStoreName) {
      setStoreNameError("Store name is required.");
      hasError = true;
    } else if (trimmedStoreName.length > STORE_NAME_MAX_LENGTH) {
      setStoreNameError(
        `Store name must be at most ${STORE_NAME_MAX_LENGTH} characters.`
      );
      hasError = true;
    } else {
      setStoreNameError("");
    }

    if (!trimmedStoreDescription) {
      setStoreDescriptionError("Store description is required.");
      hasError = true;
    } else if (trimmedStoreDescription.length > STORE_DESCRIPTION_MAX_LENGTH) {
      setStoreDescriptionError(
        `Store description must be at most ${STORE_DESCRIPTION_MAX_LENGTH} characters.`
      );
      hasError = true;
    } else {
      setStoreDescriptionError("");
    }

    if (trimmed.length > NOTE_MAX_LENGTH) {
      setNoteError(
        `Application note must be at most ${NOTE_MAX_LENGTH} characters.`
      );
      hasError = true;
    } else {
      setNoteError("");
    }

    if (hasError) return;

    setIsSubmitting(true);
    try {
      const created = await apiPost(
        "/seller-applications",
        {
          storeName: trimmedStoreName,
          storeDescription: trimmedStoreDescription,
          ...(trimmed ? { applicationNote: trimmed } : {}),
        },
        { auth: true }
      );
      toast.success("Application submitted for review.");
      onSubmitted(created);
    } catch (err) {
      const message =
        err?.message || "Could not submit your application. Please try again.";
      setFormError(message);
      toast.error(message);
      // A duplicate-pending conflict means our local state is stale —
      // refetch so the pending application is shown instead.
      if (err?.status === 409) onSubmitted(null, { refetch: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="store-name"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Store name
        </label>
        <Input
          id="store-name"
          type="text"
          value={storeName}
          disabled={isSubmitting}
          maxLength={STORE_NAME_MAX_LENGTH}
          placeholder="e.g. Pixel UI Kits"
          aria-invalid={Boolean(storeNameError) || undefined}
          aria-describedby={
            storeNameError ? "store-name-error" : "store-name-hint"
          }
          onChange={(e) => {
            setStoreName(e.target.value);
            setStoreNameError("");
            setFormError("");
          }}
          className={inputClassName}
        />
        {storeNameError ? (
          <p
            id="store-name-error"
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-destructive"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{storeNameError}</span>
          </p>
        ) : (
          <p id="store-name-hint" className="mt-1.5 text-xs text-ink/50">
            {storeName.length}/{STORE_NAME_MAX_LENGTH} characters. This is how
            your store will be presented to admins and buyers.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="store-description"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Store description
        </label>
        <textarea
          id="store-description"
          rows={3}
          value={storeDescription}
          disabled={isSubmitting}
          maxLength={STORE_DESCRIPTION_MAX_LENGTH}
          placeholder="What do you sell, and who is it for? e.g. Handmade UI kits and website templates for SaaS products."
          aria-invalid={Boolean(storeDescriptionError) || undefined}
          aria-describedby={
            storeDescriptionError
              ? "store-description-error"
              : "store-description-hint"
          }
          onChange={(e) => {
            setStoreDescription(e.target.value);
            setStoreDescriptionError("");
            setFormError("");
          }}
          className={textareaClassName}
        />
        {storeDescriptionError ? (
          <p
            id="store-description-error"
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-destructive"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{storeDescriptionError}</span>
          </p>
        ) : (
          <p
            id="store-description-hint"
            className="mt-1.5 text-xs text-ink/50"
          >
            {storeDescription.length}/{STORE_DESCRIPTION_MAX_LENGTH}{" "}
            characters.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="application-note"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Tell the admins about what you plan to sell
          <span className="ml-2 text-xs font-medium text-ink/45">Optional</span>
        </label>
        <textarea
          id="application-note"
          rows={4}
          value={note}
          disabled={isSubmitting}
          maxLength={NOTE_MAX_LENGTH}
          placeholder="e.g. UI kits and website templates for SaaS products…"
          aria-invalid={Boolean(noteError) || undefined}
          aria-describedby={
            noteError ? "application-note-error" : "application-note-hint"
          }
          onChange={(e) => {
            setNote(e.target.value);
            setNoteError("");
            setFormError("");
          }}
          className={textareaClassName}
        />
        {noteError ? (
          <p
            id="application-note-error"
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-destructive"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{noteError}</span>
          </p>
        ) : (
          <p id="application-note-hint" className="mt-1.5 text-xs text-ink/50">
            {note.length}/{NOTE_MAX_LENGTH} characters. Your buyer role stays
            unchanged until an admin approves this application.
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 rounded-full px-8 text-base font-bold shadow-md"
      >
        {isSubmitting ? (
          "Submitting…"
        ) : (
          <>
            <Send aria-hidden="true" />
            {isReapply ? "Submit new application" : "Submit application"}
          </>
        )}
      </Button>
    </form>
  );
}

export default function SellerApplicationPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState({ key: null, application: null, error: null });
  const requestKey = `my-seller-application#${nonce}`;
  const isCurrent = result.key === requestKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    apiGet("/seller-applications/me", { auth: true, signal: controller.signal })
      .then((data) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            application: data ?? null,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          setResult({
            key: requestKey,
            application: null,
            error: {
              status: err?.status ?? 0,
              message:
                err?.message || "Could not load your seller application.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [requestKey]);

  const refresh = () => setNonce((n) => n + 1);

  const handleSubmitted = (created, options = {}) => {
    if (options.refetch || !created) {
      refresh();
      return;
    }
    // Show the just-created pending application without a refetch.
    setResult({ key: requestKey, application: created, error: null });
  };

  const shell = (children) => (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Seller application"
        title="Become a seller"
        description="Apply to sell your digital products on PixelMart. An administrator reviews every application — approval promotes your account to seller."
      />
      {children}
    </section>
  );

  if (!isCurrent) {
    return shell(
      <div aria-busy="true" className="mt-8 animate-pulse space-y-4">
        <div className="h-40 rounded-2xl bg-ink/10" />
        <div className="h-12 rounded-xl bg-ink/10" />
        <div className="h-12 w-56 rounded-full bg-ink/10" />
        <span className="sr-only">Loading your seller application…</span>
      </div>
    );
  }

  if (result.error) {
    const loginHref = `/login?callbackURL=${encodeURIComponent(APPLICATION_CALLBACK)}`;
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white">
        <EmptyState
          icon={TriangleAlert}
          title="Couldn't load your application"
          description={result.error.message}
        >
          {result.error.status === 401 ? (
            <>
              <Button asChild className="h-11 rounded-full px-6 font-bold">
                <Link href={loginHref}>Log in again</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-full px-6 font-semibold"
              >
                <Link href={getRoleDashboardPath(user?.role)}>
                  Go to my dashboard
                </Link>
              </Button>
            </>
          ) : result.error.status === 403 ? (
            <Button asChild className="h-11 rounded-full px-6 font-bold">
              <Link href={getRoleDashboardPath(user?.role)}>
                Go to my dashboard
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
    );
  }

  const application = result.application;

  // Approved accounts normally arrive here with a seller session and
  // are routed by the dashboard layout; this branch covers a stale
  // buyer session that learns of the approval first.
  if (user?.role === "seller" || application?.status === "approved") {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 text-center shadow-sm sm:p-8" role="status">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime-pop/60 text-ink">
          <Check className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-extrabold tracking-tight text-ink">
          You&apos;re approved as a seller
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink/60">
          Your seller account is ready. Head to your seller dashboard to
          submit your first product for review. If this page still shows
          your buyer dashboard, sign in again to refresh your session.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-11 rounded-full px-6 font-bold shadow-sm">
            <Link href="/dashboard/seller">
              Go to seller dashboard
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (application?.status === "pending") {
    return shell(
      <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-ink">
              Application pending review
            </h2>
            <p className="text-sm text-ink/55">
              Submitted {formatDate(application.createdAt)}
            </p>
          </div>
          <span className="ml-auto">
            <ApplicationStatusBadge status={application.status} />
          </span>
        </div>
        <dl className="mt-6 space-y-4 border-t border-ink/8 pt-5 text-[15px]">
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Store name
            </dt>
            <dd className="mt-1 font-semibold leading-relaxed text-ink">
              {application.storeName || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Store description
            </dt>
            <dd className="mt-1 leading-relaxed whitespace-pre-line text-ink/70">
              {application.storeDescription || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wide text-ink/45 uppercase">
              Your application note
            </dt>
            <dd className="mt-1 leading-relaxed text-ink/70">
              {application.applicationNote || "No note provided."}
            </dd>
          </div>
        </dl>
        <p className="mt-5 text-sm leading-relaxed text-ink/60">
          An administrator will review your application. Your account stays a
          buyer account until it is approved — there&apos;s nothing more you
          need to do right now.
        </p>
      </div>
    );
  }

  if (application?.status === "rejected") {
    return shell(
      <>
        <div className="mt-8 rounded-2xl border border-red-600/20 bg-red-50 p-6 shadow-sm sm:p-8" role="alert">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
              <XCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink">
                Application not approved
              </h2>
              <p className="text-sm text-ink/55">
                Submitted {formatDate(application.createdAt)}
                {application.reviewedAt &&
                  ` · Reviewed ${formatDate(application.reviewedAt)}`}
              </p>
            </div>
            <span className="ml-auto">
              <ApplicationStatusBadge status={application.status} />
            </span>
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-ink/75">
            <strong className="font-bold text-ink">Admin reason:</strong>{" "}
            {application.rejectionReason || "No reason provided."}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink/60">
            You can address the feedback and submit a new application below.
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight text-ink">
            Apply again
          </h2>
          <div className="mt-5">
            <ApplicationForm
              onSubmitted={handleSubmitted}
              isReapply
              initialStoreName={application.storeName || ""}
              initialStoreDescription={application.storeDescription || ""}
              initialNote={application.applicationNote || ""}
            />
          </div>
        </div>
      </>
    );
  }

  // No application yet.
  return shell(
    <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-extrabold tracking-tight text-ink">
        Submit your application
      </h2>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink/60">
        Tell the review team what you plan to sell. On approval your account
        becomes a seller account and you can submit products for review from
        your seller dashboard.
      </p>
      <ol className="mt-5 grid gap-3 text-sm text-ink/65 sm:grid-cols-3">
        {["You submit", "Admin reviews", "Approval unlocks selling"].map(
          (step, index) => (
            <li
              key={step}
              className="flex items-center gap-2.5 rounded-xl bg-sand/60 px-3.5 py-3"
            >
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-lime-pop"
              >
                {index + 1}
              </span>
              <span className="font-semibold">{step}</span>
            </li>
          )
        )}
      </ol>
      <div className="mt-6">
        <ApplicationForm onSubmitted={handleSubmitted} />
      </div>
    </div>
  );
}
