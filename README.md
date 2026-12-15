# PersonalOS

PersonalOS is a wardrobe-first styling and personal routine companion for adults in India. Its screens now load the supplied Stitch HTML directly, preserving the reference copy, typography, colors, spacing, and component layouts. Desktop screens load on wide displays; supplied Android screens load on narrow displays where available.

## Included experiences

- Dashboard and optional first-run profile onboarding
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
2. Apply `supabase/migrations/20261215000000_personalos_core.sql` in the target project's SQL editor or via Supabase CLI.
3. Enable the desired email/auth providers in Supabase Auth.

The migration creates user profiles, monthly check-ins, wardrobe items, saved looks, workspace records, a verified product catalog, and a private wardrobe image bucket. User tables have row-level security policies that scope access to the authenticated user. Never put a Supabase secret/service-role key in browser config or commit it.

## Configure AI styling

Add a server-only `OPENAI_API_KEY` to `.env`. `OPENAI_MODEL` defaults to `gpt-5`; set another model available to your provider account as needed. AI routes use the Vercel AI SDK. Closet photo analysis describes the visible clothing item, not the person wearing it. Outfit suggestions use optional self-reported profile details and wardrobe metadata; they do not infer body or health information from photos.

## API routes

Protected routes expect `Authorization: Bearer <Supabase access token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health |
| GET, PUT | `/api/profile` | Read or update the signed-in user's profile |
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

The frontend supports device-local use and syncs to Supabase when a user signs in. AI generation requires a valid `OPENAI_API_KEY`. The target Supabase project's migration must be applied before its profile, wardrobe, look, and workspace routes can store data.

