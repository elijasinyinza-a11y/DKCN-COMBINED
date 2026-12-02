-- DKCN accounts: profiles, DKSE reading progress and saved keys.
-- Every table is protected by row level security: a signed-in user can
-- only see and change their own rows; signed-out visitors see nothing.

-- ---------- Profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  phone text check (char_length(phone) <= 30),
  country text default 'Zambia' check (char_length(country) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create a profile automatically when someone signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(new.raw_user_meta_data ->> 'full_name', 120));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at current.
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------- DKSE: where each reader is up to, per volume ----------
create table public.reading_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  volume_slug text not null,
  volume_number integer,
  volume_title text,
  chapter_slug text not null,
  chapter_number integer,
  chapter_title text,
  updated_at timestamptz not null default now(),
  primary key (user_id, volume_slug)
);

-- ---------- DKSE: chapters a reader has opened ----------
create table public.chapters_read (
  user_id uuid not null references auth.users (id) on delete cascade,
  volume_slug text not null,
  chapter_slug text not null,
  read_at timestamptz not null default now(),
  primary key (user_id, volume_slug, chapter_slug)
);

-- ---------- DKSE: keys a reader has saved ----------
create table public.saved_keys (
  user_id uuid not null references auth.users (id) on delete cascade,
  key_date date not null,
  title text,
  created_at timestamptz not null default now(),
  primary key (user_id, key_date)
);

alter table public.reading_progress enable row level security;
alter table public.chapters_read enable row level security;
alter table public.saved_keys enable row level security;

-- Same rule for all three: users manage only their own rows.
do $$
declare t text;
begin
  foreach t in array array['reading_progress', 'chapters_read', 'saved_keys'] loop
    execute format('create policy "Users can read their own %1$s" on public.%1$I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "Users can add their own %1$s" on public.%1$I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Users can update their own %1$s" on public.%1$I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Users can delete their own %1$s" on public.%1$I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end;
$$;

create index saved_keys_user_created_idx on public.saved_keys (user_id, created_at desc);
create index reading_progress_user_updated_idx on public.reading_progress (user_id, updated_at desc);

-- Trigger functions are not meant to be called through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
