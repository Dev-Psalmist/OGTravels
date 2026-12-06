create table if not exists public.guest_booking_requests (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique default ('OG-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,10))),
  traveller_name text not null check (char_length(traveller_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null check (char_length(phone) between 6 and 40),
  request_type text not null check (request_type in ('flight','stay','trip')),
  trip_summary jsonb not null default '{}'::jsonb,
  estimate_usd numeric(12,2) not null default 0 check (estimate_usd >= 0 and estimate_usd <= 1000000),
  currency text not null default 'USD' check (currency in ('USD','NGN')),
  status text not null default 'request_received' check (status in ('request_received','contacted','supplier_pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
alter table public.guest_booking_requests enable row level security;
revoke all on public.guest_booking_requests from anon, authenticated;
grant all on public.guest_booking_requests to service_role;
create index if not exists idx_guest_booking_email_created on public.guest_booking_requests (lower(email), created_at desc);
create index if not exists idx_guest_booking_reference on public.guest_booking_requests (booking_reference);
