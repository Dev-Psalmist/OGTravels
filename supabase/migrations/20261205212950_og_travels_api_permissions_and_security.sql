-- Tighten OG Travels API permissions and address Supabase advisor findings.
-- Keep the profile trigger callable by Postgres when auth.users rows are inserted,
-- but do not expose its SECURITY DEFINER function through the public Data API.
alter function public.handle_new_user() set search_path = public;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- The currency conversion helper uses only built-in pg_catalog functions.
alter function public.usd_to_ngn(numeric) set search_path = pg_catalog;

grant usage on schema public to anon, authenticated;

-- Public, read-only catalog data.
grant select on public.flights, public.hotels, public.tour_guides, public.sightseeing_passes to anon, authenticated;

-- Personal data is accessible only to signed-in users, with ownership enforced by RLS.
grant select, insert, update, delete on public.profiles, public.itineraries, public.itinerary_items, public.bookings to authenticated;

alter policy "Public catalog read flights" on public.flights to anon, authenticated;
alter policy "Public catalog read hotels" on public.hotels to anon, authenticated;
alter policy "Public catalog read guides" on public.tour_guides to anon, authenticated;
alter policy "Public catalog read passes" on public.sightseeing_passes to anon, authenticated;

alter policy "Users manage own profile" on public.profiles to authenticated
using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
alter policy "Users manage own itineraries" on public.itineraries to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "Users manage own itinerary items" on public.itinerary_items to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "Users manage own bookings" on public.bookings to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create index if not exists idx_bookings_itinerary on public.bookings(itinerary_id);
create index if not exists idx_itinerary_items_itinerary on public.itinerary_items(itinerary_id);
