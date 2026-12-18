-- Ebook bundles (owner, 18 Dec 2026): two or more ebooks bought together at
-- one price set in the Studio. One order; once paid, each book in the bundle
-- is owned as if bought on its own (one book_purchases row per book).
--
-- Apply before ebook bundles are put on sale. Until it is applied, "Buy the
-- bundle" stops before payment with "Something went wrong" (the order can't
-- be recorded), so no money can be taken.

-- ---------- Orders can be for an ebook bundle ----------
-- book_slug holds the bundle's web address; bundle_books the books in it
-- (slug and title) as they were when the order was placed.
alter table public.orders add column if not exists bundle_books jsonb;

alter table public.orders drop constraint if exists orders_product_check;
alter table public.orders add constraint orders_product_check
  check (product in ('library_subscription', 'ebook', 'ebook_bundle', 'circle_membership', 'circle_upgrade'));

alter table public.orders drop constraint if exists orders_product_fields_check;
alter table public.orders add constraint orders_product_fields_check check (
  (product = 'library_subscription' and book_slug is null and tier is null and bundle_books is null and (
    (months in (1, 3, 6, 12) and days is null) or (months is null and days = 7)
  ))
  or (product = 'ebook' and months is null and days is null and tier is null and bundle_books is null and book_slug ~ '^[a-z0-9-]{1,200}$')
  or (product = 'ebook_bundle' and months is null and days is null and tier is null and book_slug ~ '^[a-z0-9-]{1,200}$'
      and jsonb_typeof(bundle_books) = 'array' and jsonb_array_length(bundle_books) between 2 and 50)
  or (product = 'circle_membership' and months = 12 and days is null and book_slug is null and tier is not null and bundle_books is null)
  or (product = 'circle_upgrade' and months is null and days is null and book_slug is null and tier in ('general', 'premium') and bundle_books is null)
);

-- ---------- One order can now own several books ----------
alter table public.book_purchases drop constraint if exists book_purchases_order_id_key;
alter table public.book_purchases add constraint book_purchases_order_book_key unique (order_id, book_slug);
