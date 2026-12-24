-- 크리스마스 마을 (2026-12-24): shared building progress only (one new table, no personal data). Signed-in players add socks through the function.
create table if not exists public.seumarena_village (
  bld text primary key,
  n int not null default 0,
  goal int not null,
  updated_at timestamptz not null default now()
);
alter table public.seumarena_village enable row level security;
create policy "village read" on public.seumarena_village for select using (true);
revoke insert, update, delete on public.seumarena_village from anon, authenticated;
insert into public.seumarena_village (bld, goal) values ('gift', 20000), ('cookie', 20000), ('bell', 30000), ('sled', 15000), ('lodge', 25000) on conflict (bld) do nothing;
create or replace function public.seumarena_village_add(p_bld text, p_n int)
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if auth.uid() is null then raise exception 'login'; end if;
  if p_n < 1 or p_n > 500 then raise exception 'bad'; end if;
  update seumarena_village set n = least(goal, n + p_n), updated_at = now() where bld = p_bld returning n into v;
  return v;
end $$;
revoke all on function public.seumarena_village_add(text, int) from public, anon;
grant execute on function public.seumarena_village_add(text, int) to authenticated;
