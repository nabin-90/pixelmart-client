
import Link from "next/link";
import { Mail } from "lucide-react";

import Logo from "@/app/components/layout/Logo";

function XIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor"
      aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V8h4v2a6 6 0 0 1 2-2z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

// Only valid HTTPS social URLs are published.
function getSafeSocialUrl(value) {
  if (!value?.trim()) return null;

  try {
    const url = new URL(value.trim());

    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

const SOCIAL_LINKS = [
  {
    label: "PixelMart on X",
    Icon: XIcon,
    href: getSafeSocialUrl(process.env.NEXT_PUBLIC_SOCIAL_X_URL),
  },
  {
    label: "PixelMart on Instagram",
    Icon: InstagramIcon,
    href: getSafeSocialUrl(
      process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL
    ),
  },
  {
    label: "PixelMart on LinkedIn",
    Icon: LinkedInIcon,
    href: getSafeSocialUrl(
      process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL
    ),
  },
].filter((item) => item.href);

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

const VALID_EMAIL = CONTACT_EMAIL &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL)
    ? CONTACT_EMAIL
    : null;

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/products" },
  { label: "Become a Seller", href: "/become-a-seller" },
];

const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

function FooterColumn({ title, links }) {
  return (
    <nav aria-label={title}>
      <h3 className="text-sm font-bold tracking-wider text-paper/45 uppercase">
        {title}
      </h3>

      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-[15px] text-paper/75 transition-colors hover:text-lime-pop"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              aria-label="PixelMart home"
              className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-lime-pop/70"
            >
              <Logo tone="light" />
            </Link>

            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-paper/65">
              PixelMart is a marketplace for digital products —
              website templates, UI kits, code packages, graphics
              and ebooks from independent creators.
            </p>

            {VALID_EMAIL && (
              <a
                href={`mailto:${VALID_EMAIL}`}
                className="mt-5 inline-flex items-center gap-2 text-sm text-paper/75 transition-colors hover:text-lime-pop"
              >
                <Mail size={16} aria-hidden="true" />
                {VALID_EMAIL}
              </a>
            )}

            {SOCIAL_LINKS.length > 0 && (
              <div className="mt-6 flex items-center gap-3">
                {SOCIAL_LINKS.map(({ label, Icon, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-paper/80 transition-colors hover:border-lime-pop hover:text-lime-pop focus-visible:ring-2 focus-visible:ring-lime-pop/70 focus-visible:outline-none"
                  >
                    <Icon className="h-[1.1rem] w-[1.1rem]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <FooterColumn title="Explore" links={EXPLORE_LINKS} />
          <FooterColumn title="Company" links={COMPANY_LINKS} />
          <FooterColumn title="Legal" links={LEGAL_LINKS} />
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-paper/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PixelMart. All rights reserved.</p>
          <p className="hidden md:block">
            Templates · UI Kits · Code · Graphics · Ebooks
          </p>
        </div>
      </div>
    </footer>
  );
}
