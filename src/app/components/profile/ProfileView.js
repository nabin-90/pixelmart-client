"use client";

import UserAvatar from "@/app/components/dashboard/UserAvatar";
import ProfileForm from "@/app/components/profile/ProfileForm";
import { useSession } from "@/lib/auth-client";

/**
 * Shared profile page body for all roles. The dashboard layout has
 * already gated the session and role for this route, so the user
 * here is the signed-in account’s own record — no other user’s
 * profile data is ever loaded.
 */
export default function ProfileView({ title, description }) {
  const { data: session, refetch } = useSession();
  const user = session?.user ?? null;

  if (!user) return null;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">
        {title}
      </h1>
      {description && (
        <p className="mt-1.5 text-[15px] text-ink/60">{description}</p>
      )}

      <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center gap-4 border-b border-ink/8 pb-6">
          <UserAvatar user={user} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-ink">
              {user.name || user.email}
            </p>
            <p className="truncate text-sm text-ink/55">{user.email}</p>
            {user.role && (
              <span className="mt-2 inline-flex rounded-full bg-lime-pop/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink uppercase ring-1 ring-lime-pop">
                {user.role}
              </span>
            )}
          </div>
        </div>
        <div className="pt-6">
          <ProfileForm
            // Remount when the server-confirmed session identity changes
            // so the form always starts from the persisted values.
            key={`${user.id}:${user.updatedAt || ""}`}
            user={user}
            refetch={refetch}
          />
        </div>
      </div>
    </section>
  );
}
