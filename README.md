# StayWise
Find a flat, a room with a kitchen, or space in an owner’s home in Jaipur. Compare rents by neighbourhood, save a shortlist, and track a contact request with a Deal ID.

[Open StayWise](https://staywise-jaipur-finder.vercel.app/) · [Try a ₹15,000 flat search](https://staywise-jaipur-finder.vercel.app/search?kind=flat&maxBudget=15000) · [Local setup](#local-setup) · [How search works](#how-search-works)

[![StayWise search form with Flat selected, Vaishali Nagar entered, and a ₹15,000 monthly budget](docs/jaipur-search.webp)](https://staywise-jaipur-finder.vercel.app/)

## From a search to a deal

1. **Browse** without signing in. Choose a property type, enter a locality and set a rent ceiling. Sort results by price or recency.
2. **Shortlist** as a signed-in renter. Save a property to your wishlist or submit a contact request. The server assigns a Deal ID for tracking it in *My Deals*.
3. **Manage listings** as an owner or broker. Add property details and media, then follow enquiries in the dashboard. The public search only shows listings marked `verified`.

## How search works

For example, [/search?kind=flat&q=Vaishali%20Nagar&maxBudget=15000](https://staywise-jaipur-finder.vercel.app/search?kind=flat&q=Vaishali%20Nagar&maxBudget=15000) carries the home page choices into the search route.

| Stage | Implementation |
| --- | --- |
| Read the URL | [TanStack Router](src/routes/search.tsx) validates the query with Zod. React Query requests a page of results. |
| Fetch listings | [Server functions](src/lib/listings.functions.ts) apply property, price, locality and amenity filters in Supabase, sort the results and sign cover photo URLs for one hour. |
| Save or enquire | [Wishlist](src/lib/wishlist.functions.ts) and [lead handlers](src/lib/leads.functions.ts) use the signed-in visitor’s session. |

**Current limit** — The search screen requests the first 24 rows. Free-text search checks the name, address and locality of those rows. The server also applies the BHK filter after fetching a page. A match on a later page can be missed, and the total can include homes excluded by the BHK filter.

## Local setup

Use **Node.js 24** and **npm 11**. The app uses React 19, TypeScript, TanStack Start, Vite and Tailwind CSS. Supabase supplies PostgreSQL, authentication and file storage.

```sh
git clone https://github.com/chandoliajatin08/staywise-jaipur-finder.git
cd staywise-jaipur-finder
npm ci
cp .env.example .env.local
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` for the last step.

### Connect a development backend

1. Use a separate Supabase development project. In [the migrations](supabase/migrations), review the admin assignments in `20260610062028` and `20260624062112` before applying SQL in timestamp order. The former references a project-specific email. The latter inserts a role for a fixed user ID that will be missing in a fresh project. In a development copy, keep the functions needed by later migrations, omit both project-specific role inserts and skip creating the email-based admin trigger in both files. Keep the profile creation trigger. Assign roles only to your test accounts.
2. Create a **private** Storage bucket named `listing-media`. The SQL includes object policies for that bucket. Configure Auth redirects for your local origin, including `/dashboard` and `/reset-password`. SMS and Google sign-in need separate provider setup.
3. Fill [the five variables](.env.example) in `.env.local`. The browser and server use the same project URL and publishable key. Only the server uses `SUPABASE_SERVICE_ROLE_KEY`, including for listing queries. Keep that key out of Git and all `VITE_` variables.
4. Start the app and open the local URL printed by Vite.

```sh
npm run dev
```

The home form works without any listings. To test results, create an owner listing in your development project and mark it verified with a test admin account.

## Check a change

- **Search handoff** — choose *Flat*, enter *Vaishali Nagar*, select *Up to ₹15,000* and press *Search*. The URL should contain `kind=flat`, `q=Vaishali Nagar` and `maxBudget=15000` after decoding.
- **Visibility** — with two matching test listings, mark one pending and one verified. Only the verified one should appear.
- **Contact** — with a test renter account, submit one request in the development environment and look up the resulting Deal ID under *My Deals*.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the client and server bundles. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint on the project. |

## Deployment

The repository contains both Bun and npm lockfiles. [Vercel’s build configuration](vercel.json) uses the same clean npm install and build as the local setup. Nitro generates a server function and static assets when building for Vercel. Configure the environment variables in the hosting project and add the deployed origin to the Auth redirects. A static copy of the browser bundle alone cannot serve listing queries.
