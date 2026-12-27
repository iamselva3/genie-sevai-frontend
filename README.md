# GenieOne — customer web app

The customer website for **GenieOne**, a home-services platform. Customers can book verified professionals for cleaning, salon, AC repair, plumbing, electrical work and more. They pick a slot and pay after the job.

| Repo | What |
| --- | --- |
| **genie-sevai-frontend** (this) | Customer web app, plus the end-to-end test suite in `e2e/` |
| [genie-sevai-backend](https://github.com/iamselva3/genie-sevai-backend) | REST API (Express + MongoDB) |
| [genie-sevai-admin](https://github.com/iamselva3/genie-sevai-admin) | Admin panel + professional portal |

Stack: React 18, Vite, Tailwind CSS v4, TanStack Query and React Router. Fonts are self-hosted, and the 3D effects are pure CSS.

The `new-desgin-2027` branch uses the illustrated-house layout in Milk White, Black Rock, Bluish Purple and Lavender Indigo. The mobile homepage shows three compact service cards per row. See [the design work log](DESIGN-WORK.md) for the changes and verification.

## Run

You need the API running first (see genie-sevai-backend; `npm run dev:memory` there needs no database).

```bash
npm install
npm run dev        # http://localhost:5273
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ on :5273
npm test           # unit tests (Vitest)
```

Settings (see `.env.example`; put local values in `.env.local`). Both are read at build time:
- `VITE_API_URL`: the API address (default `http://localhost:5100/api/v1`).
- `VITE_GOOGLE_CLIENT_ID`: the Google OAuth client ID for **Continue with Google** (the same ID as `GOOGLE_CLIENT_ID` on the backend). Each address the site runs on (for example `http://localhost:5273` and the live domain) must be listed under the client's **Authorized JavaScript origins** in Google Cloud Console.

```bash
VITE_API_URL=https://api.example.com/api/v1 VITE_GOOGLE_CLIENT_ID=1234-abc.apps.googleusercontent.com npm run build
```

Host `dist/` as a static site with an SPA fallback, so unknown paths serve `index.html`.

## What's inside

- **Splash screen** (`index.html`): plain HTML/CSS, so it is the first paint. It plays once per session.
  - The GO letters draw on, the champagne star lights up, and the GenieOne wordmark appears beneath. Open `/?intro` to replay it. Customers can tap to skip.
- **Header**: logo; "Next slot ‹time›" (the earliest free slot, live from the API) with your saved address (tap to change city); a wide search bar (Ctrl/⌘K); cart and account. Desktop navigation uses a side rail and phones use a bottom bar.
- **Home**:
  - "What do you need help with?" grid of illustrated category tiles with "from ₹" badges, plus quick fixes under ₹500.
  - Offer banners, managed by the team in the admin panel (**Banners**).
    - Each banner has its own colour, text, and either a built-in illustration or an uploaded photo. A banner can also be a single full picture.
    - A banner can open a service (with a live price seal), a category or a link, or apply a coupon ("Book now" pre-applies the code).
    - Banners can be limited to certain cities and scheduled.
    - The seed starts with four: bathroom deep clean, WELCOME100, AC service and GENIE20.
  - Our promises.
  - Shelves: spotlight, most booked, and rows for individual categories (cards with artwork, a discount tag and a group tag).
  - "How it works", and a footer.
- **Artwork** (`src/components/art.tsx`):
  - Local service illustrations in `public/services/` are selected by category icon key and double as photo fallbacks.
  - Banner scenes (bathroom, AC, gift) for banners without a photo.
  - Solid tones only, no gradients.
- **Booking flow**: category → service sheet → cart (one category at a time, coupons, server-side prices) → Continue with Google (the mobile number is asked once, for the professional) → address → live slots → pay after service → confirmation.
- **Bookings**: live status, a 4-digit service PIN, the assigned professional, reschedule, cancel and rating.
- **Other pages**: account, help desk, become a professional, terms and privacy.
## Brand

The shared GO and GenieOne lockup lives in `public/genieone-logo.svg`. The splash uses its animated `#intro` view. The logo-only splash runs for two seconds including its exit. The house illustration appears on the homepage. Colour tokens live in `src/index.css`.

## End-to-end tests (`e2e/`)

The Playwright tests run on desktop Chrome and an emulated Pixel 7. They start all three apps themselves: the API on a fresh in-memory MongoDB, and production builds of this app and the admin panel. They expect the other repos cloned next to this one:

```
some-folder/
  genie-sevai-frontend/   (this repo)
  genie-sevai-backend/
  genie-sevai-admin/
```

```bash
# install dependencies in all three repos first
cd e2e
npm install
npx playwright install chromium
npm test
# ports busy? E2E_API_PORT=5101 E2E_WEB_PORT=5373 E2E_ADMIN_PORT=5374 npm test
# other folder names? E2E_BACKEND_DIR=... E2E_ADMIN_DIR=... npm test
```

The tests cover:
- the splash screen and the no-gradient rule
- banners: the team uploads a photo in the admin panel, customers see it, and switching it off hides it
- browsing, search and city availability
- the one-category cart and coupons
- booking end to end with Google sign-in and the mobile-number step, then reschedule and cancel. Google's script is replaced with a stand-in in the browser, and the test API accepts signed test tokens.
- account and forms
- admin control of service and category visibility, as seen by customers
- assigning a professional → on the way → start with the PIN → complete → rating
- double-booking protection
- the phone layout

## Performance

These are Lighthouse 12 scores on the production build. "Mobile" uses Lighthouse's simulated slow-4G connection and 4× slower CPU.

| Page | Mobile | Desktop |
| --- | --- | --- |
| Home | 94 | 99 |
| Category | 92 | 99 |
| Explore | 93 | — |

Accessibility, best practices and SEO score 100.

How it stays fast:
- The artwork is inline SVG (no image downloads), and only one font file is loaded.
- Uploaded banner photos are resized in the admin panel before upload (WebP, at most 1600 px wide). On the site they load only when their slide is first shown.
- 3D effects use CSS transforms.
- Routes are code-split.
- Fonts are preloaded.
- Off-screen shelves mount only when scrolled near and use `content-visibility`.
- Banner slides build their content only once shown.
