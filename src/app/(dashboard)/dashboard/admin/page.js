"use client";

import {
  Archive,
  Check,
  ClipboardList,
  ShieldCheck,
  Star,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";

import {
  InfoPanel,
  OverviewHeader,
  ShortcutCard,
} from "@/app/components/dashboard/DashboardCards";
import { useSession } from "@/lib/auth-client";

function firstName(user) {
  const name = (user?.name || "").trim();
  return name ? name.split(/\s+/)[0] : null;
}

export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Admin dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your administrator home on PixelMart — review what sellers submit and keep the public marketplace intentional."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <ShortcutCard
          icon={ShieldCheck}
          title="Product Management"
          description="Review pending submissions, approve listings for the public marketplace, reject with a reason, or archive."
          href="/dashboard/admin/products"
        />
        <ShortcutCard
          icon={Users}
          title="User Management"
          description="Review accounts, change buyer/seller/admin roles, and block or unblock users."
          href="/dashboard/admin/users"
        />
        <ShortcutCard
          icon={ClipboardList}
          title="Seller Applications"
          description="Review buyer applications to sell, approve accounts as sellers, or reject with a reason."
          href="/dashboard/admin/seller-applications"
        />
        <ShortcutCard
          icon={Star}
          title="Review Moderation"
          description="Inspect verified-buyer reviews and remove any that break the rules, with a recorded reason."
          href="/dashboard/admin/reviews"
        />
        <ShortcutCard
          icon={UserRound}
          title="Your Profile"
          description="Keep your administrator account details — name, photo URL, phone and bio — up to date."
          href="/dashboard/admin/profile"
        />
      </div>

      <div className="mt-4">
        <InfoPanel icon={ShieldCheck} title="Moderation queue">
          <p>
            <strong>Pending products are waiting in Product Management.</strong>{" "}
            Use the status filters there to focus on pending submissions, then
            approve a product so it appears in the public marketplace, reject
            it with a reason the seller must address, or archive it to remove
            it from view.
          </p>
          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            <div className="rounded-xl bg-sand/60 p-4">
              <Check className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-2 text-sm font-bold text-ink">Approve</h3>
              <p className="mt-1 text-sm leading-relaxed">
                Publish a reviewed submission in the marketplace.
              </p>
            </div>
            <div className="rounded-xl bg-sand/60 p-4">
              <XCircle className="h-5 w-5 text-red-600" aria-hidden="true" />
              <h3 className="mt-2 text-sm font-bold text-ink">Reject</h3>
              <p className="mt-1 text-sm leading-relaxed">
                Send it back with a required reason for the seller.
              </p>
            </div>
            <div className="rounded-xl bg-sand/60 p-4">
              <Archive className="h-5 w-5 text-ink/60" aria-hidden="true" />
              <h3 className="mt-2 text-sm font-bold text-ink">Archive</h3>
              <p className="mt-1 text-sm leading-relaxed">
                Remove a listing from public view without deleting it.
              </p>
            </div>
          </div>
        </InfoPanel>
      </div>
    </section>
  );
}
