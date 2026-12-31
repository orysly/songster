-- The song list lives in the Critty Supabase project, in one table of its own.
-- Applied by hand on 2026-12-31. It is deliberately not in Critty's migration history, so that
-- `supabase db push` in the Critty repository keeps working.
create table public.melodino_songs (
  id text primary key,
  year smallint not null check (year between 1900 and 2100),
  artist text not null check (artist <> ''),
  title text not null check (title <> ''),
  genres text[] not null check (cardinality(genres) > 0),
  year_source text,
  created_at timestamptz not null default now()
);

comment on table public.melodino_songs is
  'Song list for the Melodino party game (repo orysly/songster). Not used by Critty. Publicly readable, never publicly writable. year_source is null until the release year has been checked.';

alter table public.melodino_songs enable row level security;
revoke all on public.melodino_songs from anon, authenticated;
grant select on public.melodino_songs to anon, authenticated;
create policy melodino_songs_public_read on public.melodino_songs
  for select to anon, authenticated using (true);
