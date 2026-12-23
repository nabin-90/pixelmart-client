"use client";

import {
  ClipboardCheck,
  Eye,
  ListChecks,
  PackagePlus,
  PencilLine,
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

const WORKFLOW_STEPS = [
  {
    Icon: PackagePlus,
    title: "Submit or edit a product",
    description:
      "Add your listing details, pricing and image URLs. Submissions and edits both go back into review.",
  },
  {
    Icon: ClipboardCheck,
    title: "Pending review",
    description:
      "New and updated products wait as pending. They are not visible in the public marketplace yet.",
  },
  {
    Icon: Eye,
    title: "Approved — or rejected with a reason",
    description:
      "An administrator approves a product for the public marketplace, or rejects it with a reason you can see and act on in My Products.",
  },
];

export default function SellerOverviewPage() {
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const name = firstName(user);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <OverviewHeader
        eyebrow="Seller dashboard"
        title={name ? `Welcome back, ${name}` : "Welcome to your dashboard"}
        description="Your seller home on PixelMart — manage listings, submit new products, and follow each submission through review."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ShortcutCard
          icon={ListChecks}
          title="My Products"
          description="See every submission, its review status, and any rejection reason — then edit or archive listings."
          href="/dashboard/seller/products"
        />
        <ShortcutCard
          icon={PackagePlus}
          title="Add Product"
          description="Submit a new digital product with its details, pricing and preview image URLs for review."
          href="/dashboard/seller/products/add"
        />
        <ShortcutCard
          icon={Star}
          title="Product Reviews"
          description="Read verified-buyer reviews on your products, with product and rating filters."
          href="/dashboard/seller/reviews"
        />
        <ShortcutCard
          icon={UserRound}
          title="Your Profile"
          description="Keep your display name, photo URL, phone and bio up to date for buyers and administrators."
          href="/dashboard/seller/profile"
        />
      </div>

      <div className="mt-4">
        <InfoPanel icon={ClipboardCheck} title="How product approval works">
          <div className="grid gap-5 pt-1 sm:grid-cols-3">
            {WORKFLOW_STEPS.map(({ Icon, title, description }) => (
              <div key={title}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-bold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
          <p className="flex items-start gap-2 pt-2 text-sm">
            <PencilLine
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              Editing an existing product sends it back to pending review, so
              the public listing only ever shows reviewed content. File upload
              for the products themselves arrives with secure private storage
              in a later phase — for now, listings use thumbnail and preview
              image URLs plus file details.
            </span>
          </p>
        </InfoPanel>
      </div>
    </section>
  );
}
