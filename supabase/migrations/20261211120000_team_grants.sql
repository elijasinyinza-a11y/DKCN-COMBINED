-- Team tools (11 Dec 2026): give library access or an ebook by hand (e.g.
-- mobile money paid over WhatsApp) and raise a buyer's download limit, from
-- the team page (/account/team?tab=readers). Only the server (secret key)
-- writes these rows; readers still only see their own.

-- Who gave a manual grant, and why (payment reference, gift, correction).
alter table public.reading_access
  add column granted_by text check (char_length(granted_by) <= 254),
  add column note text check (char_length(note) <= 300);

alter table public.book_purchases
  add column granted_by text check (char_length(granted_by) <= 254),
  add column note text check (char_length(note) <= 300);

-- Find a reader's account by email (exact, case-insensitive). auth.users is
-- not exposed through the API, so this runs as its owner. Server only.
create or replace function public.find_reader(p_email text)
returns table (id uuid, email text, email_confirmed_at timestamptz, created_at timestamptz, full_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email::text, u.email_confirmed_at, u.created_at, p.full_name
    from auth.users u
    left join public.profiles p on p.id = u.id
   where lower(u.email) = lower(trim(p_email))
   limit 1;
$$;

revoke execute on function public.find_reader(text) from public, anon, authenticated;
grant execute on function public.find_reader(text) to service_role;
