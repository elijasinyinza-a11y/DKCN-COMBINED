-- City Builders' Circle: third category, Associate (owner, 13 Dec 2026).
-- Associate (K300 a year): books chosen in the Studio (not the whole library),
-- monthly online meetings, recorded training and learning materials, member
-- directory, WhatsApp community, set reading. General (K1,000) and Premium
-- (K2,500) are unchanged. An Associate can move up to General or Premium
-- during the year by paying the difference (same end date), so upgrade orders
-- now name the category they move up to.

alter table public.circle_members drop constraint if exists circle_members_tier_check;
alter table public.circle_members add constraint circle_members_tier_check check (tier in ('associate', 'general', 'premium'));

alter table public.circle_periods drop constraint if exists circle_periods_tier_check;
alter table public.circle_periods add constraint circle_periods_tier_check check (tier in ('associate', 'general', 'premium'));

alter table public.orders drop constraint if exists orders_tier_check;
alter table public.orders add constraint orders_tier_check check (tier in ('associate', 'general', 'premium'));

alter table public.orders drop constraint if exists orders_product_fields_check;
alter table public.orders add constraint orders_product_fields_check check (
  (product = 'library_subscription' and book_slug is null and tier is null and (
    (months in (1, 3, 6, 12) and days is null) or (months is null and days = 7)
  ))
  or (product = 'ebook' and months is null and days is null and tier is null and book_slug ~ '^[a-z0-9-]{1,200}$')
  or (product = 'circle_membership' and months = 12 and days is null and book_slug is null and tier is not null)
  or (product = 'circle_upgrade' and months is null and days is null and book_slug is null and tier in ('general', 'premium'))
);
