-- =====================================================================
-- Reich Wiki – Hinweise der KI an den Chef (01.12.2026)
-- Hält die KI einen Wiki-Eintrag für veraltet, unvollständig oder riskant, schreibt sie das hier hinein.
-- Der Mitarbeiter sieht diese Hinweise nicht – nur der Chef (Statistik → „Hinweise der KI“).
-- Ausführen mit:  supabase db query --linked -f supabase/migrations/20261201000000_ki_hinweise.sql
-- =====================================================================
create table if not exists public.ki_hinweise (
  id           bigint generated always as identity primary key,
  entry_id     bigint references public.entries (id) on delete cascade,
  question_id  bigint references public.questions (id) on delete cascade,
  hinweis      text not null check (length(hinweis) <= 1000),
  erledigt     boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists ki_hinweise_offen_idx on public.ki_hinweise (erledigt, created_at desc);
alter table public.ki_hinweise enable row level security;
revoke all on public.ki_hinweise from anon;
grant select, update, delete on public.ki_hinweise to authenticated;

drop policy if exists "ki-hinweise chef" on public.ki_hinweise;
create policy "ki-hinweise chef" on public.ki_hinweise for all to authenticated
  using (public.is_chef()) with check (public.is_chef());
