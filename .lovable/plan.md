# StayWise — Real Backend, Ownership, and Browse Rebuild

Lovable Cloud is now enabled. This plan rebuilds StayWise on top of real auth, storage, and a Postgres database with strict ownership rules. Localstorage listings will be removed.

## 1. Accounts & roles

- Sign-in methods: **Phone OTP**, **Email + password**, **Google**.
- One unified `/auth` page (Sign in / Sign up tabs).
- `profiles` table — display name, phone, avatar (auto-created on signup).
- `user_roles` table with enum `app_role = ('user','owner','broker','admin')`. A user can hold multiple roles.
- On first listing attempt, the user picks Owner or Broker; that role is granted.
- Security-definer function `has_role(uid, role)` used in all RLS policies (no recursion).

## 2. Database (all RLS-protected, GRANTed properly)

- `listings` — owner_id (FK auth.users), kind, name, address, locality, pincode, audience, maps_url, status (`pending`/`verified`/`rejected`), created_at, updated_at, all detail JSON fields (rules, amenities, food, flat, room_types, owner_spaces).
- `listing_photos` — listing_id, storage_path, category, sort_order.
- `listing_videos` — listing_id, storage_path.
- `leads` — deal_id, listing_id, requester_id, name, phone, created_at (visible only to listing owner + requester).
- `wishlist` — user_id, listing_id.

**RLS rules:**
- SELECT listings: anyone can read rows where `status = 'verified'`; owner can always read own rows regardless of status.
- INSERT listings: only authenticated users with role `owner` or `broker`. `owner_id` forced to `auth.uid()`.
- UPDATE / DELETE listings: only the original `owner_id` (broker can't edit owner's listing and vice-versa). Admin via `has_role(uid,'admin')`.
- `listing_photos` / `listing_videos`: write only if you own the parent listing.
- `leads`: insert by any authenticated user; select only by requester or listing owner.

## 3. Storage

- Private bucket `listing-media`.
- Path convention: `{user_id}/{listing_id}/photos/...`, `.../video/...`.
- Storage RLS: insert/update/delete only when `auth.uid()::text = (storage.foldername(name))[1]`.
- Public read via signed URLs returned by a server fn (so private bucket stays private but verified listings can show images).
- Upload limits enforced client + server: **min 4, max 15 photos** (jpg/png/webp ≤5MB each), **1 optional video ≤30MB** (mp4/webm). No YouTube/Drive links anywhere.

## 4. List Property flow (rewrite)

Auth-gated. Same 9 steps but now:
- Direct file inputs with drag-drop, instant preview, per-file remove, progress, count validation.
- On submit: create `listings` row (status=`pending`), upload media to storage, insert `listing_photos`/`listing_videos`.
- Success screen unchanged.

## 5. Owner/Broker Dashboard (private)

Route `/_authenticated/dashboard` — visible ONLY to signed-in users with role owner/broker (others see "Not available").

- "My Listings" table: thumbnail, name, type, status badge, views, leads count, created date.
- Row actions: **View** (public page), **Edit** (only fields you own), **Unpublish**, **Delete**.
- Leads tab: incoming requests for your listings (deal id, requester name/phone, time). Read-only.
- Profile tab: edit display name, phone, avatar. Email/phone tied to auth = read-only.
- All writes go through RLS — even if the UI is bypassed, the DB rejects edits from non-owners.

## 6. Browse page (99acres-style, /search)

Sticky left filter rail (desktop) / bottom sheet (mobile):
- Property type (PG, Flat, Owner's House, Room-Kitchen)
- Budget range slider
- BHK (1/2/3/4+)
- Furnishing (Fully / Semi / Unfurnished)
- Locality (multi-select, only Jaipur localities present in data)
- Audience (Boys / Girls / Any)
- Food (Veg / Non-veg / Both / Not provided)
- Amenities (multi-select chips: Wifi, AC, Parking, Power backup, Lift, Geyser, Laundry, Housekeeping, CCTV)

Right side:
- Header: result count + sort dropdown (Newest, Price low→high, Price high→low).
- Active filter chips (dismissible) at top.
- Card grid (1 col mobile, 2 col tablet, 3 col desktop): primary photo, price-from, name, locality, type chip, listed-by badge, amenity icons, "View Details" link.
- Pagination (12 per page) — no infinite scroll.
- Empty state if zero results.

Only `status='verified'` listings appear. New uploads stay PENDING until admin verifies (manual `UPDATE` for now).

## 7. Security & privacy

- All `secrets`/keys: only publishable key client-side.
- RLS on every table; explicit GRANTs.
- Server fns for: create-listing, sign upload URL, sign read URL (signed for 1 hr), submit-lead, verify-otp.
- Phone numbers in leads never exposed in HTML/JSON to non-owners.
- Input validation with Zod on every server fn.
- Detail page hides `listedBy.phone` for the public — contact only via the "Request Contact" modal which creates a `leads` row first.
- Rate-limit lead creation: max 5 per requester per 10 min (server-side check).

## 8. Detail pages

- `/pg/$id`, `/owners-house/$id`, `/flat.$id` switched from localStorage to Cloud read (server fn). 404 if not verified and not owner-viewing-own.
- Photos rendered from signed URLs.
- "Edit this listing" button shown only if `auth.uid() === listing.owner_id`.

## Technical notes

- Migrations: enums, tables, GRANTs, RLS policies, `has_role` security-definer, `handle_new_user` trigger to create profile.
- Storage bucket + policies via tool, then policies on `storage.objects`.
- Server fns under `src/lib/*.functions.ts` (createServerFn) — admin imports loaded inside `.handler()`.
- Google sign-in via `lovable.auth.signInWithOAuth("google")`.
- `attachSupabaseAuth` already wired by integration.
- Remove `src/lib/listings.ts` localStorage store; replace with server-fn helpers.

```text
src/
  routes/
    auth.tsx                       (sign in/up)
    _authenticated/
      dashboard.tsx                (My listings + Leads + Profile tabs)
      list-property.tsx            (moved under auth)
    search.tsx                     (rewritten 99acres-style)
    pg.$id.tsx / flat.$id.tsx / owners-house.$id.tsx (Cloud reads)
  lib/
    listings.functions.ts          (CRUD + signed URLs)
    leads.functions.ts
    profile.functions.ts
  components/staywise/
    UploadDropzone.tsx
    DashboardListingRow.tsx
    BrowseFilters.tsx / ListingCard.tsx
```

Approve and I'll execute in this order: migrations → storage → auth page → server fns → list-property rewrite → detail pages → dashboard → browse page.
