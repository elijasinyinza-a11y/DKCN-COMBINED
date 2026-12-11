-- 7-day library pass (owner, 11 Dec 2026): sold beside the 1/3/6/12-month
-- plans, priced in Site settings. An order is for months or for days.
alter table public.orders add column days integer;

alter table public.orders drop constraint if exists orders_product_fields_check;
alter table public.orders add constraint orders_product_fields_check check (
  (product = 'library_subscription' and book_slug is null and (
    (months in (1, 3, 6, 12) and days is null) or (months is null and days = 7)
  ))
  or (product = 'ebook' and months is null and days is null and book_slug ~ '^[a-z0-9-]{1,200}$')
);
