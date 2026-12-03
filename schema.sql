-- SensLab: Tabelle für gespeicherte Tests.
-- In Supabase unter "SQL Editor" einfügen und auf "Run" klicken.

create table if not exists public.tests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  dpi         integer,
  sens        numeric not null,
  new_sens    numeric,
  ratio       numeric not null,   -- Median erster Stopp / Zieldistanz
  spread      numeric,            -- Streuung
  n           integer,            -- Anzahl ausgewerteter Flicks
  clean       integer,            -- saubere Flicks in %
  corrections numeric,            -- Mikro-Korrekturen pro Flick
  corr_ms     integer,            -- Korrekturzeit (Median, ms)
  data        jsonb               -- alle Flicks einzeln, für spätere Auswertungen und Modelle
);

create index if not exists tests_user_created on public.tests (user_id, created_at);

-- Row Level Security: jeder sieht und ändert nur seine eigenen Tests
alter table public.tests enable row level security;

drop policy if exists "eigene Tests lesen" on public.tests;
create policy "eigene Tests lesen" on public.tests
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "eigene Tests speichern" on public.tests;
create policy "eigene Tests speichern" on public.tests
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "eigene Tests löschen" on public.tests;
create policy "eigene Tests löschen" on public.tests
  for delete to authenticated using ((select auth.uid()) = user_id);
