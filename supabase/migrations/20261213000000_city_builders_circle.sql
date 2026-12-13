-- City Builders' Circle (owner, 13 Dec 2026): a paid membership that trains
-- entrepreneurs and strengthens networking. Anyone with a DKCN account can
-- apply; the team approves; approved applicants then pay monthly or yearly
-- (apply → approve → pay, so nobody pays and is then declined). Membership
-- includes the library subscription for as long as it runs.
--
-- Only the server (secret key) writes these tables: applications and profile
-- changes go through server actions, periods are added after Flutterwave
-- confirms a payment or by the team. Members can read their own rows. The
-- member directory is read by the server for signed-in members only, never
-- through the public API.

-- ---------- One application / member profile per account ----------
create table public.circle_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  business_name text not null check (char_length(business_name) between 1 and 160),
  sector text not null check (char_length(sector) between 1 and 80),
  town text not null check (char_length(town) between 1 and 80),
  -- International format, e.g. +260971234567.
  whatsapp text not null check (whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  wants_to_learn text not null check (char_length(wants_to_learn) between 1 and 1000),
  can_offer text not null check (char_length(can_offer) between 1 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  -- Members choose whether other members see them in the directory.
  in_directory boolean not null default false,
  decided_by text check (char_length(decided_by) <= 254),
  decided_at timestamptz,
  -- Short reason or note from the team (shown to the applicant when declined).
  decision_note text check (char_length(decision_note) <= 300),
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index circle_members_status_idx on public.circle_members (status, applied_at desc);

alter table public.circle_members enable row level security;

create policy "Members can read their own Circle profile"
  on public.circle_members for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Membership periods (like reading_access) ----------
create table public.circle_periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  order_id uuid unique references public.orders (id) on delete set null,
  source text not null default 'purchase' check (source in ('purchase', 'manual')),
  granted_by text check (char_length(granted_by) <= 254),
  note text check (char_length(note) <= 300),
  -- Set when the "membership ends soon" email is sent, so it goes once.
  reminded_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index circle_periods_user_idx on public.circle_periods (user_id, ends_at desc);

alter table public.circle_periods enable row level security;

create policy "Members can read their own membership periods"
  on public.circle_periods for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Orders can now be for a membership (1 or 12 months) ----------
alter table public.orders drop constraint if exists orders_product_check;
alter table public.orders add constraint orders_product_check
  check (product in ('library_subscription', 'ebook', 'circle_membership'));

alter table public.orders drop constraint if exists orders_product_fields_check;
alter table public.orders add constraint orders_product_fields_check check (
  (product = 'library_subscription' and book_slug is null and (
    (months in (1, 3, 6, 12) and days is null) or (months is null and days = 7)
  ))
  or (product = 'ebook' and months is null and days is null and book_slug ~ '^[a-z0-9-]{1,200}$')
  or (product = 'circle_membership' and months in (1, 12) and days is null and book_slug is null)
);
