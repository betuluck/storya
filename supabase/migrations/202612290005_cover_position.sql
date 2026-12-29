alter table public.stories
  add column if not exists cover_position text not null default '50% 50%'
  check (cover_position in ('0% 0%', '50% 0%', '100% 0%', '0% 50%', '50% 50%', '100% 50%', '0% 100%', '50% 100%', '100% 100%'));
