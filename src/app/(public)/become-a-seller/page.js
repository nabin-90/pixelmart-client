
import Link from "next/link";
import { ArrowRight, Palette } from "lucide-react";

import SellerApplicationCta from "@/app/components/home/SellerApplicationCta";
import { Button } from "@/app/components/ui/button";

export const metadata = {
  title: "Become a Seller",
  description:
    "Learn about selling digital products on PixelMart.",
};

export default function BecomeSellerPage() {
  return (
    <section className="min-h-[65vh] bg-paper px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-lime-pop text-ink">
          <Palette size={30} />
        </div>

        <span className="mt-7 inline-flex rounded-full border border-brand/20 bg-brand/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand">
          Creator Community
        </span>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Your creative work deserves
          <span className="font-display font-normal italic text-brand">
            {" "}a marketplace.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-ink/65 sm:text-lg">
          Selling on PixelMart starts with a short application from your
          buyer account. An administrator reviews it — once approved, your
          account becomes a seller account and you can publish products for
          review from your seller dashboard. If an application isn&apos;t
          approved, you&apos;ll see the reason and can apply again.
        </p>

        <div className="mt-9">
          <SellerApplicationCta />
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button
            asChild
            variant="outline"
            className="h-12 rounded-full bg-white px-7 font-semibold"
          >
            <Link href="/products">
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            className="h-12 rounded-full px-7 font-semibold"
          >
            <Link href="/about">About PixelMart</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
