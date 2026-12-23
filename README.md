# PixelMart Client

The web frontend for **PixelMart**, a marketplace for digital products —
website templates, UI kits, source code, graphics, ebooks, and presentation
templates created by independent sellers.

> **Live URL:** coming soon — this placeholder will be replaced once the
> project is deployed. No production URL exists yet.

## Repositories

PixelMart is split into two separate Git repositories:

- Client (this repo): <https://github.com/nabin-90/pixelmart-client>
- Server: <https://github.com/nabin-90/pixelmart-server>

The Express API in the server repo must be running for marketplace data
(products, categories, seller/admin operations) to load.

## Purpose

PixelMart lets visitors browse approved digital products, lets creators
(sellers) submit products for admin review, and lets administrators moderate
products and manage user roles/blocking. Buyers check out through Stripe,
download purchased files securely, and review what they bought; sellers see
aggregation-backed sales/earnings statistics; admins get order and payment
record views. Accounts, sessions, and roles are powered by Better Auth;
this client also hosts the Better Auth server configuration and its MongoDB
adapter.

## Main features

- **Public marketplace** — home page with dynamic categories, Featured and
  Trending products, Featured Creators, a Customer Reviews section (genuine
  verified-buyer reviews only), How It Works, and a seller CTA; product
  listing with search, category/price/rating/file-type filters, sorting, and
  server-driven pagination; product detail pages with preview gallery,
  verified-buyer reviews (create/edit/delete for purchasers), and a link to
  the seller's public profile.
- **AI product assistant** — floating assistant on public pages that sends
  natural-language requests to the Express backend
  (`POST /api/ai/recommendations`); Gemini is never called from the browser.
- **Public seller profiles** — `/sellers/:id` shows a seller's name, photo,
  bio, approved-product count, and their approved products.
- **Accounts** — email/password registration and sign-in (optional Google
  sign-in), role-based redirects, and profile editing (name, photo URL,
  phone, bio; email/role/status are read-only).
- **Informational pages** — About, Contact, Privacy Policy, and Terms &
  Conditions.
- **Commerce** — cart, checkout, Stripe hosted payment with
  Success/Cancelled/Failed return pages (status always confirmed via the
  server, never the redirect), order history with paid-order downloads,
  and recovery actions for unpaid orders.
- **Role dashboards**
  - Buyer: statistics overview (purchases, spent, downloadable products,
    reviews, recent purchases/downloads), cart, checkout, orders, reviews,
    seller application, profile.
  - Seller: statistics overview (product counts, gross/commission/net,
    average rating, monthly chart, best sellers), product list, add/edit
    product with private file upload, archive, sales, earnings, product
    reviews (read-only), profile.
  - Admin: statistics overview (users/products/revenue, monthly charts,
    category distribution), product moderation (approve/reject/archive),
    user management (paginated; roles, block/unblock), orders, payments,
    review moderation, seller applications, profile.
- **Blocked-account protection** — blocked users see a blocked state in the
  dashboard, cannot update their Better Auth profile or mint API tokens,
  and are rejected by the API; sign-out always works.

## Technology stack

- **Next.js 16 (App Router)** with React 19, JavaScript only
- **Better Auth 1.7** (email/password, optional Google, JWT plugin for the
  API, MongoDB adapter)
- **MongoDB** via the official driver (server-side only, for Better Auth)
- **Tailwind CSS 4** with a custom PixelMart design palette (shadcn-style UI
  components built on Radix Slot)
- **Lucide** icons, **Framer Motion** animations, **Sonner** toasts

### Installed npm packages actually used

Dependencies (`package.json`):

| Package | Used for |
| --- | --- |
| `next` | App Router framework, routing, rendering, image optimization |
| `react`, `react-dom` | UI components |
| `better-auth` | Auth server (`src/lib/auth.js`), browser client, JWT plugin |
| `@better-auth/mongo-adapter` | Better Auth MongoDB adapter |
| `mongodb` | Server-side MongoDB connection for Better Auth |
| `@radix-ui/react-slot` | `asChild` composition in the Button component |
| `class-variance-authority` | Button variant styling |
| `clsx`, `tailwind-merge` | Class-name composition (`cn` helper) |
| `framer-motion` | Scroll-reveal and dialog animations |
| `lucide-react` | Icons throughout the UI |
| `sonner` | Toast notifications |
| `tailwindcss`, `tw-animate-css` | Styling and animation utilities |

Dev dependencies: `eslint` + `eslint-config-next` (linting),
`@tailwindcss/turbopack` (Tailwind Turbopack integration).

## Installation

Prerequisites: Node.js 18+ and a MongoDB database (Atlas recommended — see
the server note below), plus the PixelMart server repo running for API data.

```bash
git clone https://github.com/nabin-90/pixelmart-client.git
cd pixelmart-client
npm install
cp .env.example .env.local   # then fill in real values locally
```

## Development commands

```bash
npm run dev     # start the Next.js dev server (http://localhost:3000)
npm run lint    # run ESLint
npm run build   # production build
npm run start   # serve the production build
```

## Environment variables

Names only — copy `.env.example` to `.env.local` and fill in values there.
Never commit `.env.local`.

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth (server-only) |
| `BETTER_AUTH_URL` | Public base URL of this app (issuer for API JWTs) |
| `MONGODB_URI` | MongoDB connection string for Better Auth (server-only) |
| `MONGODB_DB_NAME` | Database name for Better Auth |
| `GOOGLE_CLIENT_ID` | Optional Google sign-in client id (server-only) |
| `GOOGLE_CLIENT_SECRET` | Optional Google sign-in secret (server-only) |
| `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH` | Public flag: `true` only when Google credentials are configured |
| `NEXT_PUBLIC_API_URL` | Base URL of the PixelMart Express API (public) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional public contact email shown on `/contact`; leave unset to show an unavailable message |

## Architecture overview

### App Router route structure

```
src/app/
  layout.js                  Root layout (fonts, toaster)
  not-found.js               Global 404
  (public)/
    layout.js                Navbar + Footer shell
    page.js                  Home (Hero, Categories, Featured, Trending, Featured Creators, Customer Reviews, How It Works, Seller CTA)
    products/                Paginated listing (loading/error boundaries) + [id] detail with reviews
    sellers/[id]/            Public seller profile (loading/error boundaries)
    about/ contact/ privacy/ terms/
    login/ register/
  (dashboard)/
    layout.js                Authenticated shell: sidebar/topbar, role guard, blocked state
    profile/                 Redirects to the role-specific profile
    dashboard/
      buyer/                 Overview (statistics), cart, checkout, orders,
                             orders/[id]/success|cancel|failed, reviews,
                             seller-application, profile
      seller/                Overview (statistics), products, products/add,
                             products/[id]/edit, sales, earnings, reviews, profile
      admin/                 Overview (statistics), products (moderation), users
                             (paginated), orders, payments, reviews,
                             seller-applications, profile
  api/auth/[...all]/route.js Better Auth handlers
src/app/components/          layout, home, products, dashboard, profile, users,
                             auth, info, orders, reviews, admin, ai, ui
src/lib/
  auth.js                    Better Auth server config (roles, JWT, blocked hook)
  auth-client.js             Browser auth client
  api-client.js              Centralized Express API client
  auth-redirect.js           Role dashboard paths + safe callback validation
  dashboard-navigation.js    Role-based dashboard navigation config
  mongodb.js                 Server-only MongoDB client for Better Auth
  format.js, utils.js        Formatting and class helpers
```

### Better Auth integration

- `src/lib/auth.js` configures Better Auth on the server: email/password
  (with server-side password-complexity hook), optional Google, a MongoDB
  adapter, custom user fields (`role` and `status` are server-controlled
  with `input: false`; `phone` and `bio` are optional editable fields), a
  JWT plugin issuing minimal tokens (`id` + `role` claims only — verified
  by the Express server through the public JWKS endpoint), and a
  before-hook that rejects protected actions (profile updates, credential
  changes, token issuance) for blocked accounts using an authoritative
  database session read. Sign-out is never blocked.
- `src/app/api/auth/[...all]/route.js` exposes the Auth handlers.
- `src/lib/auth-client.js` is the browser client (`useSession`, `signIn`,
  `signUp`, `signOut`, `updateUser`, JWT plugin). It contains no secrets.
- The dashboard layout gates content on the verified session and the
  required role for the route segment, shows a loading state while the
  session resolves (no unauthenticated flash), and routes blocked users to
  a blocked state that still allows sign-out.

### Centralized API client

All Express API calls go through `src/lib/api-client.js`. For authenticated
requests it obtains a short-lived JWT from Better Auth (`authClient.token()`),
sends it as a Bearer token for that single request (never stored in browser
storage), and unwraps the server's `{ success, message, data }` envelope —
throwing a typed `ApiError` (with HTTP status) otherwise. Login-expiry,
forbidden, and unavailable states are surfaced from that status.
`apiGetWithPagination` additionally returns the envelope's sibling
`pagination` metadata for the paginated products and admin-users lists.

## Deliberately not implemented yet

Automated seller payouts (earnings are calculated and displayed, never
disbursed), pagination beyond the Explore Products and Admin Users pages,
and chat-history persistence for the AI assistant (single-turn by design;
queries are never stored). Everything else listed above is implemented; the
UI says so honestly wherever a feature is not live.
