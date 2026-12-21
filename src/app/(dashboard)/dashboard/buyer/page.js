"use client";

import Link from "next/link";
import {
  ClipboardList,
  Compass,
  Info,
  ShoppingBag,
  Star,
  UserRound,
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

export default function BuyerOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Buyer dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your buyer home on PixelMart — jump back into the marketplace or manage your account details."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ShortcutCard
          icon={Compass}
          title="Explore Products"
          description="Browse approved templates, UI kits, code, graphics and ebooks from independent creators."
          href="/products"
        />
        <ShortcutCard
          icon={ClipboardList}
          title="Become a Seller"
          description="Submit a seller application for admin review. Approval promotes your account so you can start publishing products."
          href="/dashboard/buyer/seller-application"
        />
        <ShortcutCard
          icon={UserRound}
          title="Your Profile"
          description="Review your account details and keep your name, photo URL, phone and bio up to date."
          href="/dashboard/buyer/profile"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <InfoPanel icon={ShoppingBag} title="Purchases">
          <p>
            <strong>You don&apos;t have any purchases recorded yet.</strong>{" "}
            Buying isn&apos;t enabled on PixelMart today — payment and secure
            downloads arrive in a later phase. Once checkout is available,
            your purchases will be listed here.
          </p>
          <p>
            Until then, you can browse approved listings and preview imagery
            in the{" "}
            <Link
              href="/products"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              marketplace
            </Link>
            .
          </p>
        </InfoPanel>

        <InfoPanel icon={Star} title="Reviews">
          <p>
            <strong>No reviews yet.</strong> Verified-purchaser reviews will
            be introduced after purchasing exists, so reviews can be tied to
            real orders. When that system launches, your reviews will appear
            here.
          </p>
        </InfoPanel>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-ink/10 bg-sand/60 p-5 text-sm leading-relaxed text-ink/70">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Signed in as{" "}
          <strong className="font-bold text-ink">
            {user?.name || user?.email}
          </strong>{" "}
          ({user?.email}) with a buyer role. Appearance in the marketplace
          starts with browsing — create your profile details whenever
          you&apos;re ready.
        </p>
      </div>
    </section>
  );
}
