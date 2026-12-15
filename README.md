# PersonalOS

A wardrobe-first personal styling app for adults in India. It starts with a user’s own closet, builds occasion-based outfits, and can pair looks with currently verified catalog items.

## Run locally

Requirements: Node.js 20+ and pnpm.

```sh
pnpm install
Copy-Item .env.example .env
pnpm dev
```

The Vite frontend runs at `http://localhost:5173`; the Express API runs at `http://localhost:3001`. `pnpm build` type-checks both apps and builds the web frontend.

## Configure Supabase

1. Create or resume a Supabase project. The project currently linked to this workspace is paused; this repository does not resume or modify it automatically.
2. Copy the project URL and publishable key into `.env` as `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
3. Apply `supabase/migrations/20261215000000_personalos_core.sql` in the Supabase SQL editor or with the Supabase CLI.
4. Enable the sign-in providers you intend to support under Supabase Auth.

The migration creates profiles, monthly profile check-ins, wardrobe entries, saved looks, and a verified product catalog. It enables row-level security, scopes personal data to the signed-in user, and creates a private `wardrobe` image bucket. Never put a Supabase secret/service-role key in the browser or commit it to Git.

## Configure AI styling

Add a server-only `OPENAI_API_KEY` to `.env`. `OPENAI_MODEL` defaults to `gpt-5`; change it to a model enabled for your provider account if needed. The API uses Vercel AI SDK structured output. The styling prompt receives the user's brief, optional self-reported profile fields, and their wardrobe metadata; it can only return item IDs that belong to that wardrobe. It does not analyze body photos or diagnose skin/hair conditions.

## API

Protected routes expect `Authorization: Bearer <Supabase access token>` from the signed-in user's session.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health |
| GET, PUT | `/api/profile` | Read or update the current user's profile |
| GET, POST | `/api/profile/check-ins` | Read or add a monthly profile snapshot |
| GET, POST, DELETE | `/api/wardrobe` | List, add, or remove wardrobe pieces; photo upload is private |
| GET, POST, DELETE | `/api/looks` | List, save, or remove looks |
| POST | `/api/stylist/recommendation` | Generate an outfit and match verified catalog products |
| GET | `/api/products` | Search active products verified in the last 30 days |

The product catalog has no client write permissions. Products must be added by a trusted catalog import/admin workflow and refreshed with accurate INR prices, links, and verification dates. The app returns no invented retailer, price, or product data.

## Current integration status

The backend and schema are ready for configuration, but the present React screens still use browser-local storage and are not yet wired to Supabase Auth or these API routes. Once project credentials are configured, the next implementation step is connecting sign-up/sign-in and migrating the frontend state to the API.

