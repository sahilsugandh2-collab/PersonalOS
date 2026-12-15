# PersonalOS

PersonalOS is a wardrobe-first styling and personal routine companion for adults in India. The supplied Stitch screens remain available as a design preview; control interactions hand off to the live workspace so forms and section actions use real account data. Desktop screens load on wide displays; supplied Android-sized screens load on narrow displays where available.

## Included experiences

- Dashboard and first-time, multi-step profile onboarding with optional measurements and appearance details
- Email sign-up and sign-in with Supabase Auth
- Digital wardrobe with manual entry, photo upload, and AI-suggested item details
- Occasion-led AI outfit suggestions using the user's own wardrobe
- Outfit planner and saved looks
- Self-guided personal colour notes, hair and beard inspiration
- User-managed skincare and haircare routines
- Self-reported fitness/activity log and monthly progress check-ins
- Atelier AI assistant
- Smart Shopping backed only by a verified product catalog
- Profile, privacy, and account settings
- GSAP transitions for section changes and onboarding steps, with reduced-motion support
- Per-account “What’s new” release acknowledgement
- Original Stitch screen set in `public/stitch-reference/stitch_personalos_luxury_ai_stylist/`
- Installable PWA shell using the supplied Android-sized screens

## Run locally

Requirements: Node.js 20+ and pnpm.

```sh
pnpm install
Copy-Item .env.example .env
pnpm dev
```

The web app runs at `http://localhost:5173` and Express API at `http://localhost:3001`. `pnpm build` type-checks client and server, then creates the web build. Android users can install the PWA from a compatible browser; this repository does not yet contain a signed native APK.

## Configure Supabase

1. Use the Supabase project URL and publishable key in `.env` for both server and browser variables. The `VITE_` values are public by design.
2. Apply `supabase/migrations/20261215000000_personalos_core.sql`, then `supabase/migrations/20261215010000_personalos_onboarding_release.sql` in the target project's SQL editor or via Supabase CLI.
3. Enable the desired email/auth providers in Supabase Auth.

The migrations create user profiles, onboarding and release state, monthly check-ins, wardrobe items, saved looks, workspace records, a verified product catalog, and a private wardrobe image bucket. Existing accounts are marked as already onboarded; new accounts are created with onboarding pending. User tables have row-level security policies that scope access to the authenticated user. Never put a Supabase secret/service-role key in browser config or commit it.

## Configure AI styling

Add a server-only `OPENAI_API_KEY` to `.env`. `OPENAI_MODEL` defaults to `gpt-5`; set another model available to your provider account as needed. AI routes use the Vercel AI SDK. Closet photo analysis describes the visible clothing item, not the person wearing it. Outfit suggestions use optional self-reported profile details and wardrobe metadata; they do not infer body or health information from photos.

## API routes

Protected routes expect `Authorization: Bearer <Supabase access token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health |
| GET, PUT | `/api/profile` | Read or update the signed-in user's profile |
| POST | `/api/profile/onboarding/complete` | Save profile details and complete first-run setup |
| POST | `/api/profile/release-dismissal` | Remember a dismissed release notice for the signed-in account |
| GET, POST | `/api/profile/check-ins` | Read or add monthly profile snapshots |
| GET, POST, DELETE | `/api/wardrobe` | Read, add, or remove clothing; photos are private |
| POST | `/api/wardrobe/analyze` | Suggest editable details from a clothing photo |
| GET, POST, DELETE | `/api/looks` | Read, save, or delete looks |
| POST | `/api/stylist/recommendation` | Suggest a closet-based outfit and verified catalog matches |
| POST | `/api/assistant` | Ask Atelier a personal style/routine question |
| GET | `/api/products` | Search catalog items verified within the last 30 days |
| GET, POST, DELETE | `/api/workspace/:kind` | Store routines, colour notes, fitness, progress, and settings |

Product catalog writes are not exposed to clients. A trusted administrator/import must add current items, INR prices, retailer links, and verification dates. Without verified rows, Smart Shopping shows an empty state rather than invented product details.

## Current runtime requirements

Personal data is saved only for a signed-in account. AI generation requires a configured AI provider key. Apply both Supabase migrations before using onboarding, account data, or workspace persistence.
