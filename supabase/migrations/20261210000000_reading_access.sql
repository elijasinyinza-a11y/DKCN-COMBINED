-- Library subscription: online (ebook) access to every book in the library,
-- paid in one go for 1, 3, 6 or 12 months. Paperbacks are bought separately
-- and are not recorded here. The featured book and the first chapter of
-- every other volume are free and need no row.
--
-- Only the server (secret key) writes these tables, after Flutterwave confirms
-- a payment. Signed-in readers can see their own rows; nobody else can.

-- ---------- Orders: one per checkout ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null check (char_length(email) <= 254),
  name text check (char_length(name) <= 120),
  product text not null default 'library_subscription' check (product in ('library_subscription')),
  months integer not null check (months in (1, 3, 6, 12)),
  label text not null check (char_length(label) <= 200),
  amount numeric(12, 2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'successful', 'failed', 'cancelled')),
  flw_transaction_id bigint unique,
  flw_ref text,
  payment_type text,
  amount_charged numeric(12, 2),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index orders_user_idx on public.orders (user_id, created_at desc);

alter table public.orders enable row level security;

create policy "Users can read their own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Access periods ----------
-- One row per paid period. Renewing early starts the new period when the
-- current one ends, so periods follow on without overlapping.
create table public.reading_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product text not null default 'library_subscription' check (product in ('library_subscription')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  order_id uuid unique references public.orders (id) on delete set null,
  source text not null default 'purchase' check (source in ('purchase', 'manual')),
  -- Set when the "ends in a week" email is sent, so it goes once.
  reminded_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index reading_access_user_idx on public.reading_access (user_id, ends_at desc);

alter table public.reading_access enable row level security;

create policy "Users can read their own access"
  on public.reading_access for select to authenticated
  using ((select auth.uid()) = user_id);
