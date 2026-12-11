-- Ebook purchases (owner, 11 Dec 2026): a single book bought on the site.
-- The buyer can download it as an EPUB (a personal copy carrying their name)
-- and read it in the online reader for good. The library subscription stays
-- as it is alongside this.
--
-- As with subscriptions, only the server (secret key) writes these tables,
-- after Flutterwave confirms a payment. Readers can see their own rows.

-- ---------- Orders can now be for one ebook ----------
alter table public.orders drop constraint if exists orders_product_check;
alter table public.orders drop constraint if exists orders_months_check;
alter table public.orders alter column months drop not null;
alter table public.orders add column book_slug text;

alter table public.orders add constraint orders_product_check check (product in ('library_subscription', 'ebook'));
alter table public.orders add constraint orders_product_fields_check check (
  (product = 'library_subscription' and months in (1, 3, 6, 12) and book_slug is null)
  or (product = 'ebook' and months is null and book_slug ~ '^[a-z0-9-]{1,200}$')
);

-- ---------- One row per book a reader owns ----------
create table public.book_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- The book's web address in the Bookstore (Sanity book slug).
  book_slug text not null check (book_slug ~ '^[a-z0-9-]{1,200}$'),
  book_title text not null check (char_length(book_title) <= 300),
  order_id uuid unique references public.orders (id) on delete set null,
  source text not null default 'purchase' check (source in ('purchase', 'manual')),
  -- Each download makes a personal copy. The limit covers new phones and lost
  -- files; the team can raise it for a reader who runs out.
  download_count integer not null default 0 check (download_count >= 0),
  download_limit integer not null default 5 check (download_limit >= 0),
  last_downloaded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, book_slug)
);

create index book_purchases_user_idx on public.book_purchases (user_id, created_at desc);

alter table public.book_purchases enable row level security;

create policy "Users can read their own ebook purchases"
  on public.book_purchases for select to authenticated
  using ((select auth.uid()) = user_id);

-- Counts a download only while the buyer has downloads left (one statement,
-- so two clicks at once can't both pass the limit). Server only.
create or replace function public.use_ebook_download(p_user uuid, p_book text)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  with used as (
    update public.book_purchases
       set download_count = download_count + 1, last_downloaded_at = now()
     where user_id = p_user and book_slug = p_book and download_count < download_limit
    returning 1
  )
  select exists (select 1 from used);
$$;

revoke execute on function public.use_ebook_download(uuid, text) from public, anon, authenticated;
