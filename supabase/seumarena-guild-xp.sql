-- 길드 XP (2026-11-30): 길드원 승리 +3~5, 부길드장 +3~7, 길드장 +5~10, 길드 상점 구매 +10
alter table public.seumarena_guilds add column if not exists xp int not null default 0;
alter table public.seumarena_guild_members add column if not exists xp_at timestamptz;
create or replace function public.seumarena_guild_xp(p_kind text) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); me public.seumarena_guild_members; n int := 0; nx int;
begin
  if uid is null then return jsonb_build_object('r', 'login'); end if;
  select * into me from public.seumarena_guild_members where user_id = uid;
  if not found then return jsonb_build_object('r', 'none'); end if;
  if p_kind = 'win' then
    if me.xp_at is not null and me.xp_at > now() - interval '60 seconds' then return jsonb_build_object('r', 'wait'); end if;
    n := case me.role when 2 then 5 + floor(random() * 6) when 1 then 3 + floor(random() * 5) else 3 + floor(random() * 3) end;
    update public.seumarena_guild_members set xp_at = now() where user_id = uid;
  elsif p_kind = 'buy' then n := 10;
  elsif p_kind <> 'get' then return jsonb_build_object('r', 'bad'); end if;
  update public.seumarena_guilds set xp = xp + n where id = me.guild_id returning xp into nx;
  return jsonb_build_object('r', 'ok', 'add', n, 'xp', nx);
end $$;
revoke all on function public.seumarena_guild_xp(text) from public, anon;
grant execute on function public.seumarena_guild_xp(text) to authenticated;
