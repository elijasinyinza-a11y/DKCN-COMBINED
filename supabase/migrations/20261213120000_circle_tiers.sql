-- City Builders' Circle membership categories (owner, 13 Dec 2026):
-- General (K1,000 a year) and Premium (K2,500 a year), yearly only, prices set
-- in the Studio. Applicants choose a category when applying; the team can
-- change it when approving. A General member can move up to Premium mid-year
-- by paying the difference: their current year (and any year already paid
-- ahead) becomes Premium, with the same end date.

-- Category asked for / approved.
alter table public.circle_members
  add column tier text not null default 'general' check (tier in ('general', 'premium'));

-- Category of each paid or given period.
alter table public.circle_periods
  add column tier text not null default 'general' check (tier in ('general', 'premium')),
  -- The upgrade order that turned this period into Premium, if any.
  add column upgrade_order_id uuid references public.orders (id) on delete set null;

-- Orders: membership orders carry their category; upgrades are their own product.
alter table public.orders
  add column tier text check (tier in ('general', 'premium'));

alter table public.orders drop constraint if exists orders_product_check;
alter table public.orders add constraint orders_product_check
  check (product in ('library_subscription', 'ebook', 'circle_membership', 'circle_upgrade'));

alter table public.orders drop constraint if exists orders_product_fields_check;
alter table public.orders add constraint orders_product_fields_check check (
  (product = 'library_subscription' and book_slug is null and tier is null and (
    (months in (1, 3, 6, 12) and days is null) or (months is null and days = 7)
  ))
  or (product = 'ebook' and months is null and days is null and tier is null and book_slug ~ '^[a-z0-9-]{1,200}$')
  or (product = 'circle_membership' and months = 12 and days is null and book_slug is null and tier is not null)
  or (product = 'circle_upgrade' and months is null and days is null and book_slug is null and tier = 'premium')
);

create index circle_periods_upgrade_order_idx on public.circle_periods (upgrade_order_id);
