-- 逃离 BFSU · 账号与全服排行榜数据库
-- 在 Supabase Dashboard → SQL Editor 中完整执行一次即可。

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 16),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_nickname_lower_unique
  on public.profiles (lower(btrim(nickname)));

alter table public.profiles enable row level security;

drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "profiles_own_update" on public.profiles;
create policy "profiles_own_update"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

grant select on table public.profiles to anon, authenticated;
grant update (nickname, updated_at) on table public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nickname text;
begin
  v_nickname := btrim(coalesce(new.raw_user_meta_data ->> 'nickname', split_part(coalesce(new.email, ''), '@', 1)));
  if char_length(v_nickname) < 2 then
    v_nickname := '玩家' || substr(new.id::text, 1, 6);
  end if;
  v_nickname := left(v_nickname, 16);

  insert into public.profiles (id, nickname)
  values (new.id, v_nickname)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any accounts created before this trigger existed.
insert into public.profiles (id, nickname)
select
  u.id,
  left(
    coalesce(
      nullif(btrim(u.raw_user_meta_data ->> 'nickname'), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      '玩家' || substr(u.id::text, 1, 6)
    ),
    16
  )
from auth.users u
on conflict (id) do nothing;

create table if not exists public.leaderboard_scores (
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('normal', 'endless')),
  score bigint not null check (score >= 0 and score <= 1000000000),
  survival_seconds integer not null check (survival_seconds >= 0 and survival_seconds <= 604800),
  kills integer not null check (kills >= 0 and kills <= 1000000),
  level integer not null check (level >= 1 and level <= 10000),
  victory boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, mode)
);

create index if not exists leaderboard_mode_rank_idx
  on public.leaderboard_scores (mode, score desc, survival_seconds desc, kills desc, level desc, updated_at asc);

alter table public.leaderboard_scores enable row level security;

drop policy if exists "leaderboard_public_read" on public.leaderboard_scores;
create policy "leaderboard_public_read"
  on public.leaderboard_scores for select
  to anon, authenticated
  using (true);

grant select on table public.leaderboard_scores to anon, authenticated;

drop function if exists public.submit_score(text, integer, integer, integer, boolean);

create function public.submit_score(
  p_mode text,
  p_survival_seconds integer,
  p_kills integer,
  p_level integer,
  p_victory boolean default false
)
returns table (
  user_id uuid,
  mode text,
  score bigint,
  survival_seconds integer,
  kills integer,
  level integer,
  victory boolean,
  updated_at timestamptz,
  is_new_best boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_mode text := lower(btrim(coalesce(p_mode, '')));
  v_seconds integer;
  v_kills integer := greatest(0, least(coalesce(p_kills, 0), 1000000));
  v_level integer := greatest(1, least(coalesce(p_level, 1), 10000));
  v_victory boolean := coalesce(p_victory, false);
  v_score bigint;
  v_old public.leaderboard_scores%rowtype;
  v_new public.leaderboard_scores%rowtype;
  v_is_new_best boolean := false;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;

  if v_mode not in ('normal', 'endless') then
    raise exception 'INVALID_MODE';
  end if;

  if v_mode = 'normal' then
    v_seconds := greatest(0, least(coalesce(p_survival_seconds, 0), 180));
    v_victory := v_victory and v_seconds >= 180;
  else
    v_seconds := greatest(0, least(coalesce(p_survival_seconds, 0), 604800));
    v_victory := false;
  end if;

  v_score :=
    v_seconds::bigint * 100
    + v_kills::bigint * 10
    + v_level::bigint * 100
    + case when v_victory then 5000 else 0 end;

  select * into v_old
  from public.leaderboard_scores s
  where s.user_id = v_uid and s.mode = v_mode;

  if v_old.user_id is null then
    insert into public.leaderboard_scores (
      user_id, mode, score, survival_seconds, kills, level, victory, created_at, updated_at
    ) values (
      v_uid, v_mode, v_score, v_seconds, v_kills, v_level, v_victory, now(), now()
    )
    returning * into v_new;
    v_is_new_best := true;
  elsif v_score > v_old.score then
    update public.leaderboard_scores s
    set score = v_score,
        survival_seconds = v_seconds,
        kills = v_kills,
        level = v_level,
        victory = v_victory,
        updated_at = now()
    where s.user_id = v_uid and s.mode = v_mode
    returning * into v_new;
    v_is_new_best := true;
  else
    v_new := v_old;
  end if;

  return query
  select
    v_new.user_id,
    v_new.mode,
    v_new.score,
    v_new.survival_seconds,
    v_new.kills,
    v_new.level,
    v_new.victory,
    v_new.updated_at,
    v_is_new_best;
end;
$$;

revoke all on function public.submit_score(text, integer, integer, integer, boolean) from public;
grant execute on function public.submit_score(text, integer, integer, integer, boolean) to authenticated;

drop function if exists public.get_leaderboard(text, integer);

create function public.get_leaderboard(
  p_mode text,
  p_limit integer default 50
)
returns table (
  rank bigint,
  user_id uuid,
  nickname text,
  score bigint,
  survival_seconds integer,
  kills integer,
  level integer,
  victory boolean,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    row_number() over (
      order by
        s.score desc,
        s.survival_seconds desc,
        s.kills desc,
        s.level desc,
        s.updated_at asc
    )::bigint as rank,
    s.user_id,
    p.nickname,
    s.score,
    s.survival_seconds,
    s.kills,
    s.level,
    s.victory,
    s.updated_at
  from public.leaderboard_scores s
  join public.profiles p on p.id = s.user_id
  where s.mode = lower(btrim(coalesce(p_mode, '')))
  order by
    s.score desc,
    s.survival_seconds desc,
    s.kills desc,
    s.level desc,
    s.updated_at asc
  limit greatest(1, least(coalesce(p_limit, 50), 100));
$$;

revoke all on function public.get_leaderboard(text, integer) from public;
grant execute on function public.get_leaderboard(text, integer) to anon, authenticated;

notify pgrst, 'reload schema';
