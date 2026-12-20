import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  Component,
  LayoutTemplate,
  PackagePlus,
  Palette,
  PenTool,
  Presentation,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { InfoShell, InfoSection } from "@/app/components/info/InfoShell";
import { Button } from "@/app/components/ui/button";

export const metadata = {
  title: "About",
  description:
    "What PixelMart is, the digital resources creators share here, and how the buyer and seller experience works.",
};

const RESOURCE_TYPES = [
  {
    Icon: LayoutTemplate,
    title: "Website templates",
    description:
      "Launch-ready website and landing page templates for brands, stores and portfolios.",
    tileClass: "bg-primary/10 text-primary",
  },
  {
    Icon: Component,
    title: "UI kits",
    description:
      "Design systems, components and screens that help you design products faster.",
    tileClass: "bg-ink text-lime-pop",
  },
  {
    Icon: CodeXml,
    title: "Source code",
    description:
      "Starters, snippets and building blocks developers can drop into real projects.",
    tileClass: "bg-lime-pop/50 text-ink",
  },
  {
    Icon: Palette,
    title: "Graphics & illustrations",
    description:
      "Illustrations, icon sets, artwork and visual assets for polished products.",
    tileClass: "bg-primary text-white",
  },
  {
    Icon: BookOpen,
    title: "Ebooks",
    description:
      "Guides and resources from creators on design, code and building a business.",
    tileClass: "bg-sand text-ink",
  },
  {
    Icon: Presentation,
    title: "Presentation templates",
    description: "Polished slide decks for pitches, talks and reports.",
    tileClass: "bg-primary/10 text-primary",
  },
];

const BUYER_STEPS = [
  {
    title: "Browse and search approved products",
    description:
      "Explore the marketplace by category or search, then open a product page to see its description, preview images, price, and the creator behind it.",
  },
  {
    title: "Create a free account",
    description:
      "Registering lets you manage your profile and prepares your account for buying when checkout becomes available.",
  },
  {
    title: "Purchases when they are enabled",
    description:
      "Buying and downloading will be introduced once payment and secure-download features are integrated — until then, listings are presented for browsing and review.",
  },
];

const SELLER_STEPS = [
  {
    title: "Submit your product",
    description:
      "Sellers describe the resource with a name, category, descriptions, thumbnail and preview image URLs, pricing, tags and file details such as type and size.",
  },
  {
    title: "Review before it goes public",
    description:
      "New and edited listings go to pending review. An administrator approves, rejects (with a reason you can act on), or archives the listing.",
  },
  {
    title: "Sell once approved",
    description:
      "Approved products appear in the public marketplace with your name shown as the creator, and you can edit or archive them from your dashboard.",
  },
];

function StepList({ steps }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-lime-pop"
          >
            {index + 1}
          </span>
          <span>
            <strong className="block font-bold text-ink">{step.title}</strong>
            <span className="mt-1 block text-[15px] leading-relaxed">
              {step.description}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function AboutPage() {
  return (
    <InfoShell
      eyebrow="About PixelMart"
      title="A marketplace for"
      accent="digital products"
      description="PixelMart is a marketplace where independent creators share digital resources and buyers discover work they can build on — templates, UI kits, code, graphics, ebooks and more, made by people working on the web."
    >
      <InfoSection id="resources" title="Types of digital resources">
        <p>
          Creators list downloadable-style digital resources across these
          categories. Each listing includes its name, description, preview
          imagery, price and creator details so buyers can judge the fit
          before anything else happens.
        </p>
        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          {RESOURCE_TYPES.map(({ Icon, title, description, tileClass }) => (
            <div
              key={title}
              className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm"
            >
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tileClass}`}
              >
                <Icon className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold tracking-tight text-ink">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </InfoSection>

      <InfoSection id="buyers" title="The buyer experience">
        <StepList steps={BUYER_STEPS} />
        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild className="h-11 rounded-full px-6 font-bold shadow-sm">
            <Link href="/products">
              <Search className="h-4 w-4" aria-hidden="true" />
              Explore Products
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full bg-white px-6 font-semibold"
          >
            <Link href="/register">Create an account</Link>
          </Button>
        </div>
      </InfoSection>

      <InfoSection id="creators" title="The creator (seller) experience">
        <StepList steps={SELLER_STEPS} />
        <p>
          File upload for the products themselves is not part of the current
          experience — sellers currently provide listing information and
          image URLs while secure private file storage is integrated in a
          later phase.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild className="h-11 rounded-full px-6 font-bold shadow-sm">
            <Link href="/register">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Start selling
            </Link>
          </Button>
        </div>
      </InfoSection>

      <InfoSection id="moderation" title="Kept intentional, by review">
        <p>
          Every product is reviewed before it appears in the marketplace, and
          approved listings remain moderated afterwards. That review step is
          how PixelMart keeps the catalogue focused on resources that are
          ready to be discovered.
        </p>
        <div className="grid gap-4 pt-2 sm:grid-cols-3">
          <div className="rounded-2xl border border-ink/10 bg-sand/60 p-5">
            <ShieldCheck
              className="h-6 w-6 text-primary"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-bold text-ink">Reviewed listings</h3>
            <p className="mt-1 text-sm leading-relaxed">
              Submissions wait in pending review — nothing goes public until
              it is approved.
            </p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-sand/60 p-5">
            <PackagePlus
              className="h-6 w-6 text-primary"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-bold text-ink">Creator-led</h3>
            <p className="mt-1 text-sm leading-relaxed">
              Independent creators set their pricing and describe what their
              product includes.
            </p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-sand/60 p-5">
            <PenTool className="h-6 w-6 text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-ink">Honest previews</h3>
            <p className="mt-1 text-sm leading-relaxed">
              Listings show preview images and details up front so buyers can
              evaluate before deciding.
            </p>
          </div>
        </div>
      </InfoSection>

      <div className="flex flex-col items-start gap-4 rounded-3xl bg-ink p-7 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Ready to{" "}
            <span className="font-display font-normal text-lime-pop italic">
              explore?
            </span>
          </h2>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-paper/70">
            Browse approved templates, UI kits, code, graphics and ebooks from
            independent creators.
          </p>
        </div>
        <Button
          asChild
          className="h-12 shrink-0 rounded-full bg-lime-pop px-7 font-bold text-ink shadow-md hover:bg-lime-pop/90"
        >
          <Link href="/products">
            Explore Products
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </InfoShell>
  );
}
