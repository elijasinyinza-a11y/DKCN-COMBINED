-- DKCN Sprint 5: forms, newsletter and giving.
--
-- Public forms and payment records are written only by the website's server
-- (with the Supabase secret key, which bypasses row level security). Nothing
-- here can be read or written with the public (publishable) key, except that
-- a signed-in giver can read their own gifts and partnerships.

-- ---------- Prayer requests (/prayer) ----------
create table public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text check (char_length(name) <= 120),
  email text check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 30),
  request text not null check (char_length(request) between 1 and 5000),
  confidential boolean not null default true,
  wants_contact boolean not null default false,
  ip_hash text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Contact messages (/contact) ----------
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 30),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  ip_hash text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Newsletter (home page) — confirmed by email ----------
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  token uuid not null default gen_random_uuid() unique,
  source text check (char_length(source) <= 60),
  ip_hash text,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index newsletter_subscribers_email_key on public.newsletter_subscribers (lower(email));

-- ---------- Testimony submissions (/testimonies) — approved in the Studio ----------
create table public.testimony_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text check (char_length(email) <= 254),
  location text check (char_length(location) <= 120),
  text text not null check (char_length(text) between 1 and 5000),
  consent boolean not null,
  sanity_id text,
  ip_hash text,
  created_at timestamptz not null default now()
);

-- ---------- Monthly partnerships ----------
create table public.partnerships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null check (char_length(email) <= 254),
  name text check (char_length(name) <= 120),
  phone text check (char_length(phone) <= 30),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'ZMW' check (currency = 'ZMW'),
  designation text not null check (char_length(designation) <= 120),
  designation_label text not null check (char_length(designation_label) <= 200),
  -- card: charged automatically each month by the gateway.
  -- mobile_money: emailed a one-tap payment link each month.
  method text not null check (method in ('card', 'mobile_money')),
  status text not null default 'pending' check (status in ('pending', 'active', 'cancelled')),
  flw_plan_id bigint,
  pay_token uuid not null default gen_random_uuid() unique,
  next_reminder_on date,
  started_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Gifts (every payment attempt; one row per charge) ----------
create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  partnership_id uuid references public.partnerships (id) on delete set null,
  email text not null check (char_length(email) <= 254),
  name text check (char_length(name) <= 120),
  phone text check (char_length(phone) <= 30),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'ZMW' check (currency = 'ZMW'),
  designation text not null check (char_length(designation) <= 120),
  designation_label text not null check (char_length(designation_label) <= 200),
  kind text not null check (kind in ('one_time', 'monthly_first', 'monthly_renewal', 'monthly_reminder')),
  status text not null default 'pending' check (status in ('pending', 'successful', 'failed', 'cancelled')),
  payment_type text check (char_length(payment_type) <= 60),
  flw_transaction_id bigint unique,
  flw_ref text,
  amount_charged numeric(12, 2),
  paid_at timestamptz,
  receipt_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One gateway payment plan per monthly amount (created on first use).
create table public.flw_payment_plans (
  amount numeric(12, 2) primary key,
  plan_id bigint not null,
  created_at timestamptz not null default now()
);

-- ---------- Row level security ----------
alter table public.prayer_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.testimony_submissions enable row level security;
alter table public.partnerships enable row level security;
alter table public.gifts enable row level security;
alter table public.flw_payment_plans enable row level security;

-- Givers who are signed in can see their own records. No insert, update or
-- delete policies: only the server (secret key) records payments.
create policy "Givers can read their own gifts"
  on public.gifts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Partners can read their own partnerships"
  on public.partnerships for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Indexes ----------
create index gifts_user_created_idx on public.gifts (user_id, created_at desc);
create index gifts_partnership_idx on public.gifts (partnership_id);
create index gifts_email_idx on public.gifts (lower(email));
create index partnerships_user_idx on public.partnerships (user_id);
create index partnerships_email_idx on public.partnerships (lower(email));
create index partnerships_reminder_idx on public.partnerships (next_reminder_on) where status = 'active' and method = 'mobile_money';
-- Used by the per-visitor rate limit on the forms.
create index prayer_requests_ip_idx on public.prayer_requests (ip_hash, created_at desc);
create index contact_messages_ip_idx on public.contact_messages (ip_hash, created_at desc);
create index newsletter_subscribers_ip_idx on public.newsletter_subscribers (ip_hash, created_at desc);
create index testimony_submissions_ip_idx on public.testimony_submissions (ip_hash, created_at desc);

-- ---------- Keep updated_at current (function from the accounts migration) ----------
create trigger gifts_touch_updated_at
  before update on public.gifts
  for each row execute function public.touch_updated_at();
create trigger partnerships_touch_updated_at
  before update on public.partnerships
  for each row execute function public.touch_updated_at();

-- ---------- Link earlier guest gifts when someone creates an account ----------
-- Gifts given as a guest with the same email appear in the new account's history
-- once the email is confirmed (so nobody can claim another person's gifts).
create function public.link_guest_giving()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is not null and (old.email_confirmed_at is null or tg_op = 'INSERT') then
    update public.gifts set user_id = new.id where user_id is null and lower(email) = lower(new.email);
    update public.partnerships set user_id = new.id where user_id is null and lower(email) = lower(new.email);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_confirmed_link_giving
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.link_guest_giving();

revoke execute on function public.link_guest_giving() from public, anon, authenticated;
