-- OG Travels initial schema. Run in the Supabase SQL editor.
create extension if not exists pgcrypto;

create or replace function public.usd_to_ngn(amount numeric)
returns numeric language sql immutable as $$ select round(amount * 1600, 2); $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,
  preferred_currency text not null default 'USD' check (preferred_currency in ('USD','NGN')),
  passport_country text,
  passport_number_encrypted text,
  travel_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.flights (
  id uuid primary key default gen_random_uuid(),
  airline text not null, flight_number text not null, origin_code char(3) not null, destination_code char(3) not null,
  departure_at timestamptz not null, arrival_at timestamptz not null, stops integer not null default 0,
  cabin text not null default 'Economy', price_usd numeric(12,2) not null check(price_usd>=0),
  price_ngn numeric(14,2) generated always as (public.usd_to_ngn(price_usd)) stored,
  image_url text, supplier text, is_demo boolean not null default true, created_at timestamptz default now()
);
create table if not exists public.hotels (
  id uuid primary key default gen_random_uuid(), name text not null, city text not null, country text not null,
  property_type text, description text, rating numeric(2,1) default 0, amenities text[] default '{}',
  price_usd numeric(12,2) not null check(price_usd>=0),
  price_ngn numeric(14,2) generated always as (public.usd_to_ngn(price_usd)) stored,
  image_url text, is_demo boolean not null default true, created_at timestamptz default now()
);
create table if not exists public.tour_guides (
  id uuid primary key default gen_random_uuid(), full_name text not null, city text not null, country text not null,
  bio text, languages text[] default '{}', specialties text[] default '{}', hourly_rate_usd numeric(12,2) not null check(hourly_rate_usd>=0),
  price_ngn numeric(14,2) generated always as (public.usd_to_ngn(hourly_rate_usd)) stored,
  rating numeric(2,1) default 0, image_url text, is_verified boolean not null default false, is_demo boolean not null default true, created_at timestamptz default now()
);
create table if not exists public.sightseeing_passes (
  id uuid primary key default gen_random_uuid(), name text not null, city text not null, country text not null,
  description text, category text, duration text, price_usd numeric(12,2) not null check(price_usd>=0),
  price_ngn numeric(14,2) generated always as (public.usd_to_ngn(price_usd)) stored,
  image_url text, is_demo boolean not null default true, created_at timestamptz default now()
);
create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'My trip', destination text, start_date date, end_date date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(), itinerary_id uuid not null references public.itineraries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check(item_type in ('flight','hotel','guide','pass','custom')),
  catalog_item_id uuid, title text not null, notes text, day_number integer not null default 1,
  starts_at timestamptz, ends_at timestamptz, sort_order integer not null default 0,
  price_usd numeric(12,2) not null default 0 check(price_usd>=0),
  price_ngn numeric(14,2) generated always as (public.usd_to_ngn(price_usd)) stored,
  created_at timestamptz not null default now()
);
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  itinerary_id uuid references public.itineraries(id) on delete set null,
  booking_reference text unique not null default ('OG-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,10))),
  status text not null default 'draft' check(status in ('draft','pending','confirmed','cancelled','failed')),
  currency text not null default 'USD' check(currency in ('USD','NGN')),
  total_usd numeric(12,2) not null default 0,
  total_ngn numeric(14,2) generated always as (public.usd_to_ngn(total_usd)) stored,
  traveller_details jsonb not null default '{}'::jsonb,
  payment_provider text, provider_reference text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.flights enable row level security;
alter table public.hotels enable row level security;
alter table public.tour_guides enable row level security;
alter table public.sightseeing_passes enable row level security;
alter table public.itineraries enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "Public catalog read flights" on public.flights;
create policy "Public catalog read flights" on public.flights for select using (true);
drop policy if exists "Public catalog read hotels" on public.hotels;
create policy "Public catalog read hotels" on public.hotels for select using (true);
drop policy if exists "Public catalog read guides" on public.tour_guides;
create policy "Public catalog read guides" on public.tour_guides for select using (true);
drop policy if exists "Public catalog read passes" on public.sightseeing_passes;
create policy "Public catalog read passes" on public.sightseeing_passes for select using (true);

drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Users manage own itineraries" on public.itineraries;
create policy "Users manage own itineraries" on public.itineraries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own itinerary items" on public.itinerary_items;
create policy "Users manage own itinerary items" on public.itinerary_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own bookings" on public.bookings;
create policy "Users manage own bookings" on public.bookings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public) values ('og-travels-media','og-travels-media',true)
on conflict (id) do nothing;
drop policy if exists "Public can view OG travel media" on storage.objects;
create policy "Public can view OG travel media" on storage.objects for select using (bucket_id='og-travels-media');
drop policy if exists "Authenticated users upload own media" on storage.objects;
create policy "Authenticated users upload own media" on storage.objects for insert to authenticated
with check (bucket_id='og-travels-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users update own media" on storage.objects;
create policy "Users update own media" on storage.objects for update to authenticated
using (bucket_id='og-travels-media' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='og-travels-media' and (storage.foldername(name))[1]=auth.uid()::text);

create index if not exists idx_itineraries_user on public.itineraries(user_id);
create index if not exists idx_itinerary_items_owner on public.itinerary_items(user_id, itinerary_id);
create index if not exists idx_bookings_user on public.bookings(user_id);
create index if not exists idx_flights_route_date on public.flights(origin_code,destination_code,departure_at);
