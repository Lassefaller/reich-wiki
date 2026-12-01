-- Härtung (01.12.2026): Hilfsfunktionen nicht für Anonyme, fester search_path
revoke execute on function public.is_chef(), public.is_active_user() from anon, public;
grant execute on function public.is_chef(), public.is_active_user() to authenticated;
alter function public.touch_updated_at() set search_path = public;
