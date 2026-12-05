# OG Travels

OG Travels is a travel discovery and itinerary-planning application built with Next.js App Router, Tailwind CSS and Supabase.

## Features
- Flight, boutique stay, local guide and sightseeing discovery
- Day-by-day itinerary builder and trip summary
- USD and NGN display at the fixed demonstration rate of ₦1,600 per $1
- Supabase-ready profile, catalog, itinerary and booking schema with row-level security
- Responsive layouts for desktop and mobile

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

Add your Supabase project URL and anon key to `.env.local`.

## Supabase setup
1. Create a Supabase project.
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL Editor.
3. Run `supabase/seed.sql` for demonstration catalog data.
4. Set the `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables.
5. Enable Email and Google providers under Supabase Authentication. Configure the Google OAuth client and redirect URL in the Supabase dashboard.

## Important
Catalog seed data is illustrative, not live supplier inventory. The current checkout saves a trip draft and does not process payments or confirm a supplier booking. Production flight/hotel/experience inventory and payment processing require approved supplier and payment-provider accounts. Passport data should be encrypted and handled under an appropriate privacy and retention policy; never store raw card details.
