# AllDoses

Independent UK price comparison for licensed GLP-1 treatments (Mounjaro, Wegovy pen, Wegovy pill, Foundayo) and TRT, from registered UK pharmacies and clinics only. The same data feeds the DoseDue app.

## Stack
- Next.js 16 (App Router), static pages with hourly revalidation, deployed on Vercel.
- Data: JSON seed in `data/`, or the shared Supabase Postgres when `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set (`lib/data.ts`).
- No CSS framework: one stylesheet, `app/globals.css`.

## Run it
```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Data
| File | What |
|---|---|
| `data/products.json` | Treatments, strengths, titration steps, pack sizes |
| `data/providers.json` | Pharmacies and clinics with GPhC / CQC / HIS numbers |
| `data/prices.json` | One row per provider, product and strength, with source URL and date checked |
| `data/offers.json` | Discount codes and first-order offers |

Every price must come from the provider's public price page or a partner feed. Licensed UK providers only: no research-use or grey-market sellers.

## Shared API (for the DoseDue app)
- `GET /api/v1/dataset`: everything in one call (cache it in the app).
- `GET /api/v1/prices?country=uk&product=mounjaro&strength=5mg`
- `GET /api/v1/products`, `GET /api/v1/providers`
- `GET /llms.txt`: plain-text summary of cheapest prices for AI search.

Price maths (per week, per dose, per mg, course cost) lives in `lib/pricing.ts` and has no framework imports, so the app can copy it.

## Supabase
1. Create a project, run `supabase/schema.sql` in the SQL editor.
2. `npm run seed:sql`, then run `supabase/seed.sql`.
3. Set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel.

The anon key can only read catalogue tables and the `dataset_v1` view. Email sign-ups go through `/api/subscribe` with the service role key, server side only. `price_history` records every price change automatically.

## Preview
`npm run build && npm start`, then `PREVIEW_BASE=http://localhost:3000 npm run preview` writes a single-file preview to `preview/dist/index.html`.

## Deploy (Vercel)
Import the repo in Vercel (framework: Next.js), add the env vars above, then point alldoses.com at the project.

## Provider coverage
- `data/registry/cqc-remote.json`: online-doctor pool from the CQC register (OGL v3). Rebuild with `python3 scripts/registry/cqc_candidates.py <HSCA_Active_Locations.ods>` (needs LibreOffice and openpyxl).
- `data/registry/known-sellers.json`: every UK GLP-1/TRT provider we know of and whether we list it.
- `node scripts/registry/coverage.mjs`: coverage report (listed vs known, plus the CQC shortlist still to screen).
