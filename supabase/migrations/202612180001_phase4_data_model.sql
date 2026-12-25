create extension if not exists pgcrypto;

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

insert into public.roles (name)
values ('reader'), ('author'), ('publisher'), ('moderator'), ('admin')
on conflict (name) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_roles (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete restrict,
  primary key (profile_id, role_id)
);

create table if not exists public.publishers (
  id uuid primary key default gen_random_uuid(),
  owner_profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author_profile_id uuid references public.profiles(id) on delete set null,
  publisher_id uuid references public.publishers(id) on delete set null,
  title text not null,
  slug text not null unique,
  summary text,
  cover_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.story_categories (
  story_id uuid not null references public.stories(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (story_id, category_id)
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  title text not null,
  position integer not null check (position > 0),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  unique (story_id, position)
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  position integer not null check (position > 0),
  content text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  unique (chapter_id, position),
  check (
    btrim(content) = ''
    or cardinality(regexp_split_to_array(btrim(content), '[[:space:]]+')) <= 250
  )
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  page_id uuid references public.pages(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  parent_comment_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'published'
    check (status in ('pending', 'published', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists public.library (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (profile_id, story_id)
);

create table if not exists public.reading_progress (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete set null,
  page_id uuid references public.pages(id) on delete set null,
  progress_percent smallint not null default 0
    check (progress_percent between 0 and 100),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_reading_progress_story_without_page
on public.reading_progress(profile_id, story_id)
where page_id is null;

create unique index if not exists idx_reading_progress_story_page
on public.reading_progress(profile_id, story_id, page_id)
where page_id is not null;

create or replace function public.enforce_chapter_page_limit()
returns trigger
language plpgsql
as $$
declare
  affected_chapter_id uuid;
  page_count integer;
begin
  affected_chapter_id := coalesce(new.chapter_id, old.chapter_id);
  perform pg_advisory_xact_lock(hashtextextended(affected_chapter_id::text, 0));

  select count(*) into page_count
  from public.pages
  where chapter_id = affected_chapter_id;

  if page_count > 10 then
    raise exception 'A chapter may contain at most 10 pages';
  end if;
  return new;
end;
$$;

drop trigger if exists pages_enforce_chapter_limit_insert on public.pages;
create constraint trigger pages_enforce_chapter_limit_insert
after insert or update of chapter_id on public.pages
deferrable initially deferred
for each row execute function public.enforce_chapter_page_limit();

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists stories_set_updated_at on public.stories;
create trigger stories_set_updated_at
before update on public.stories
for each row execute function public.set_updated_at();

drop trigger if exists reading_progress_set_updated_at on public.reading_progress;
create trigger reading_progress_set_updated_at
before update on public.reading_progress
for each row execute function public.set_updated_at();

create index if not exists idx_publishers_owner on public.publishers(owner_profile_id);
create index if not exists idx_stories_author on public.stories(author_profile_id);
create index if not exists idx_stories_publisher_status on public.stories(publisher_id, status);
create index if not exists idx_stories_status_updated on public.stories(status, updated_at desc);
create index if not exists idx_story_categories_category on public.story_categories(category_id);
create index if not exists idx_chapters_story_position on public.chapters(story_id, position);
create index if not exists idx_pages_chapter_position on public.pages(chapter_id, position);
create index if not exists idx_comments_story_created on public.comments(story_id, created_at desc);
create index if not exists idx_comments_page_created on public.comments(page_id, created_at desc);
create index if not exists idx_library_profile_saved on public.library(profile_id, saved_at desc);
create index if not exists idx_reading_progress_profile_updated on public.reading_progress(profile_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.publishers enable row level security;
alter table public.categories enable row level security;
alter table public.stories enable row level security;
alter table public.story_categories enable row level security;
alter table public.chapters enable row level security;
alter table public.pages enable row level security;
alter table public.comments enable row level security;
alter table public.library enable row level security;
alter table public.reading_progress enable row level security;

create policy "profiles_read_public" on public.profiles for select using (true);
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "publishers_read_public" on public.publishers for select using (true);
create policy "categories_read_public" on public.categories for select using (true);
create policy "story_categories_read_public" on public.story_categories for select using (true);

create policy "published_stories_read" on public.stories for select
using (status = 'published' or author_profile_id = auth.uid());

create policy "published_chapters_read" on public.chapters for select
using (
  status = 'published'
  or exists (
    select 1 from public.stories s
    where s.id = chapters.story_id and s.author_profile_id = auth.uid()
  )
);

create policy "published_pages_read" on public.pages for select
using (
  status = 'published'
  or exists (
    select 1
    from public.chapters c
    join public.stories s on s.id = c.story_id
    where c.id = pages.chapter_id and s.author_profile_id = auth.uid()
  )
);

create policy "published_comments_read" on public.comments for select
using (status = 'published' or profile_id = auth.uid());
create policy "comments_insert_own" on public.comments for insert
with check (profile_id = auth.uid());
create policy "comments_update_own" on public.comments for update
using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "library_owner" on public.library
for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "progress_owner" on public.reading_progress
for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

