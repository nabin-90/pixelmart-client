import {
  InfoList,
  InfoSection,
  InfoShell,
  LegalReviewNotice,
} from "@/app/components/info/InfoShell";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "The rules for using PixelMart: account responsibility, acceptable marketplace use, and seller listing responsibilities.",
};

export default function TermsPage() {
  return (
    <InfoShell
      eyebrow="Legal"
      title="Terms &"
      accent="Conditions"
      description="These terms govern your use of PixelMart. By creating an account or using the marketplace, you agree to them."
    >
      <LegalReviewNotice />

      <InfoSection id="accounts" title="Your account">
        <p>
          You are responsible for the information on your account and for
          everything done while signed in to it. Keep your credentials secure,
          sign out on shared devices, and do not share your account with
          others. Provide accurate registration information, and keep your
          profile details — such as your name and contact phone number —
          up to date through your profile page.
        </p>
        <p>
          Accounts are assigned a role by PixelMart (buyer, seller or admin).
          Roles determine which parts of the marketplace you can access, and
          they cannot be changed from the profile form. PixelMart may restrict
          an account that breaks these terms, including by blocking it.
        </p>
      </InfoSection>

      <InfoSection id="acceptable-use" title="Acceptable use">
        <p>When using PixelMart, you agree not to:</p>
        <InfoList
          items={[
            "Use the marketplace for any unlawful purpose, or to submit content you do not have the right to submit",
            "Infringe another person's intellectual property, impersonate someone else, or misrepresent a product or its contents",
            "Misuse accounts or sessions, attempt to access another user's account or data, or probe or disrupt the service",
            "Mislead buyers through listings, imagery or pricing, or interfere with review and moderation",
            "Abuse the marketplace in ways that degrade it for other users, including automated abuse of forms and uploads",
          ]}
        />
        <p>
          We may remove content, archive listings, or restrict accounts that
          breach these terms, and we may decline or reverse actions taken
          through the marketplace where they do.
        </p>
      </InfoSection>

      <InfoSection id="seller-listings" title="Seller listings and content">
        <p>
          Sellers are responsible for everything they submit: the accuracy of
          the listing, the rights to sell the product and use its imagery, and
          the honesty of descriptions, pricing and file details. A seller who
          cannot demonstrate those rights should not list the product.
        </p>
        <p>
          Submitted products enter a review queue. A listing is marked pending
          when submitted or edited, and becomes publicly visible only after an
          administrator approves it. Administrators may reject a listing (the
          seller sees the reason and can address it) or archive a listing at
          any time. Approval is a visibility decision, not a guarantee about a
          product&apos;s quality or fitness for a particular purpose.
        </p>
        <p>
          Sellers keep responsibility for their products after approval,
          including keeping listings accurate and archiving products they no
          longer wish to offer.
        </p>
      </InfoSection>

      <InfoSection id="buyers" title="Buying and downloading products">
        <p>
          PixelMart currently presents approved listings for browsing.{" "}
          <strong>
            Purchases and downloads are only available when those features are
            enabled
          </strong>{" "}
          — payment processing and secure downloads are not yet integrated,
          so no product purchase can be completed through PixelMart today.
          When purchasing becomes available, the terms applying to a purchase
          (including how delivered products may be used) will be described in
          the marketplace before checkout.
        </p>
        <p>
          Product information is provided by sellers. Buyers are responsible
          for checking that a product meets their needs — for example its
          software requirements, file type and included contents as described
          in the listing — before any purchase is enabled.
        </p>
      </InfoSection>

      <InfoSection id="content-rights" title="Ownership and rights">
        <p>
          Creators retain whatever rights they hold in the products they
          submit. Listing a product on PixelMart does not transfer those
          rights, and for the avoidance of doubt, nothing on the public
          marketplace grants rights in a product beyond viewing its listing.
          Any licence to use a purchased product will be tied to the purchase
          flow when purchasing is enabled.
        </p>
      </InfoSection>

      <InfoSection id="service-changes" title="The service may change">
        <p>
          PixelMart is under active development. Features may be added,
          changed or removed, and marketplace policies — including these
          terms — will be revised as features such as seller onboarding,
          payments and secure downloads are introduced. The revision month at
          the top of this page changes with each revision; continued use after
          a revision means you accept the updated terms.
        </p>
      </InfoSection>
    </InfoShell>
  );
}
