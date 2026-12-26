import Link from "next/link";
import { CircleAlert, Mail, MessageSquareText } from "lucide-react";

import { InfoShell, InfoSection } from "@/app/components/info/InfoShell";
import { Button } from "@/app/components/ui/button";

export const metadata = {
  title: "Contact",
  description:
    "How to reach the PixelMart team by email, and help with common account and marketplace questions.",
};

/**
 * Public contact email, configured deliberately via
 * NEXT_PUBLIC_CONTACT_EMAIL. When it is unset (or not a plausible
 * address), the page says so plainly instead of inventing an address.
 */
function getContactEmail() {
  const raw = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  if (!raw) return null;
  // Basic plausibility check only — the value is operator-configured.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return null;
  return raw;
}

const HELP_TOPICS = [
  {
    title: "Account questions",
    description:
      "Help signing in, registering, or updating the profile details on your account.",
  },
  {
    title: "Products and listings",
    description:
      "Questions about a listing, a preview, or what a digital product includes.",
  },
  {
    title: "Selling on PixelMart",
    description:
      "Questions about submitting a product or how review and approval work.",
  },
];

export default function ContactPage() {
  const contactEmail = getContactEmail();

  return (
    <InfoShell
      eyebrow="Contact"
      title="Get in"
      accent="touch"
      description="Questions about your account, a product, or selling on PixelMart? Reach the team by email using the details below."
    >
      <InfoSection id="email" title="Email us">
        {contactEmail ? (
          <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Mail className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-4 text-[15px] leading-relaxed">
              Write to us at{" "}
              <a href={`mailto:${contactEmail}`} className="break-all">
                {contactEmail}
              </a>{" "}
              and mention the topic below that best fits your question. Please
              don&apos;t send passwords or payment details by email — we
              will never ask for them.
            </p>
            <div className="mt-5">
              <Button
                asChild
                className="h-11 rounded-full px-6 font-bold text-white! shadow-sm hover:text-white!"
              >
                <a href={`mailto:${contactEmail}`}>Email PixelMart</a>
              </Button>
            </div>
          </div>
        ) : (
          <div
            role="note"
            className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white p-6 shadow-sm sm:p-7"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand text-ink/60">
              <CircleAlert className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-ink">
                Contact details aren&apos;t available yet
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">
                A public contact email hasn&apos;t been configured for this
                marketplace yet, so there is no address to publish here. In
                the meantime, account profile details can be managed from
                your dashboard after you log in, and approved products can
                be browsed in the marketplace.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="h-11 rounded-full px-6 font-bold shadow-sm"
                >
                  <Link href="/products">Explore Products</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-full bg-white px-6 font-semibold"
                >
                  <Link href="/about">About PixelMart</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </InfoSection>

      <InfoSection id="topics" title="What to write about">
        <div className="grid gap-4 pt-2 sm:grid-cols-3">
          {HELP_TOPICS.map(({ title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm"
            >
              <MessageSquareText
                className="h-6 w-6 text-primary"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-bold text-ink">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
        <p>
          For questions about how your information is handled, see our{" "}
          <Link href="/privacy">Privacy Policy</Link>, and for the rules that
          govern using PixelMart, see our{" "}
          <Link href="/terms">Terms &amp; Conditions</Link>.
        </p>
      </InfoSection>
    </InfoShell>
  );
}
