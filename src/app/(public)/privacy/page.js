import {
  InfoList,
  InfoSection,
  InfoShell,
  LegalReviewNotice,
} from "@/app/components/info/InfoShell";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How PixelMart handles account and profile data, authentication sessions, and product information submitted by sellers.",
};

export default function PrivacyPage() {
  return (
    <InfoShell
      eyebrow="Legal"
      title="Privacy"
      accent="Policy"
      description="This policy explains what information PixelMart collects, how authentication sessions work, and how information you submit is used — based on how the marketplace actually operates today."
    >
      <LegalReviewNotice />

      <InfoSection id="information-we-collect" title="Information we collect">
        <p>
          <strong>Account and profile data.</strong> When you register, we
          collect your name, email address, and a password. Your password is
          processed by our authentication system and is never stored as plain
          text. You may optionally add a profile photo URL, phone number, and
          a short bio from your profile page; an email address must be
          provided to create an account, while those profile extras are
          entirely optional.
        </p>
        <p>
          <strong>Role and status.</strong> Every account is assigned a role
          (buyer, seller, or admin) and an account status. These are set by
          the server — new accounts start as buyers with active status — and
          cannot be changed through the profile form.
        </p>
        <p>
          <strong>Product information submitted by sellers.</strong> Sellers
          submit listing information including product name, category,
          short and full descriptions, thumbnail and preview image URLs,
          regular and discount pricing, tags, and optional details such as
          software, file type, and file size. Sellers&apos; display names
          appear on their approved listings.
        </p>
        <p>
          <strong>Sign-in with a provider.</strong> If sign-in with Google is
          enabled on a deployment, the provider supplies the basic profile
          information needed to create your account (such as name, email and
          photo) through that sign-in flow.
        </p>
      </InfoSection>

      <InfoSection id="sessions" title="Authentication and sessions">
        <p>
          When you sign in, PixelMart creates a session so the site knows who
          you are without asking for your password on every page. Your
          browser holds a session cookie issued by our authentication system;
          signing out clears that session. Short-lived access tokens used to
          call the marketplace API carry only your account identifier and
          role, and are kept in memory by the client rather than stored in
          browser storage.
        </p>
        <p>
          Sessions let us check that you are signed in before showing
          dashboard pages, and let us apply role rules — for example, seller
          pages are only available to seller accounts and moderation pages
          only to administrators.
        </p>
      </InfoSection>

      <InfoSection id="how-we-use" title="How information is used">
        <p>Information is used to operate the marketplace, specifically to:</p>
        <InfoList
          items={[
            "Create and authenticate your account, and keep you signed in",
            "Show your profile information back to you, and display your name as the creator on approved listings",
            "Publish approved products in the marketplace and operate search, categories and filtering",
            "Route seller submissions through moderation, and show sellers the outcome of that review",
            "Enforce account roles and protect seller and administrator pages",
          ]}
        />
        <p>
          <strong>What is not collected.</strong> PixelMart does not currently
          process payments, so no payment card details are collected by us.
          Secure private file storage and downloads are not yet integrated,
          so product files themselves are not uploaded to or served from
          PixelMart storage. If these features are added later, this policy
          will be updated to describe them before they launch.
        </p>
      </InfoSection>

      <InfoSection id="visibility" title="What others can see">
        <p>
          Approved product listings — including their descriptions, imagery,
          pricing, and the seller&apos;s display name — are visible to anyone
          browsing the marketplace, signed in or not. Pending, rejected and
          archived listings are not shown publicly; sellers can see their own
          submissions and any rejection reason, and administrators can review
          submissions across the marketplace. Your email address, phone
          number and bio are part of your account profile and are shown to
          you in your dashboard; they are not displayed on product listings.
        </p>
      </InfoSection>

      <InfoSection id="retention-and-control" title="Your profile, your control">
        <p>
          You can update your name, profile photo URL, phone number and bio at
          any time from your profile page, and those changes apply to your
          account immediately. Your email address, role and status are shown
          read-only for security. If you are a seller, you can edit or archive
          your listings from your dashboard; archived listings are removed
          from public view.
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Changes to this policy">
        <p>
          As marketplace features are added — for example payments or secure
          downloads — this policy will be revised to describe the new data
          handling, and the revision month at the top of this page will be
          updated. The version published here is the version currently in
          effect.
        </p>
      </InfoSection>
    </InfoShell>
  );
}
