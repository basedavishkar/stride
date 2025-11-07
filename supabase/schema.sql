-- Enable extensions (if not already enabled)
create extension if not exists pgcrypto;

-- Profiles: one row per user (id = auth.uid())
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  currency text not null default 'USD',
  focus text,
  onboarding_complete boolean not null default false,
  xp int not null default 0,
  coins int not null default 0,
  streak int not null default 0,
  total_savings numeric not null default 0,
  total_debt numeric not null default 0,
  net_worth numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Savings goal: single row per user for MVP
create table if not exists public.savings_goal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric not null default 0,
  current_amount numeric not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id)
);

-- Debt: optional aggregate entry
create table if not exists public.debt (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total numeric not null,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.savings_goal enable row level security;
alter table public.debt enable row level security;

-- Profiles policies
create policy if not exists "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid());

create policy if not exists "profiles_insert_own"
  on public.profiles for insert
  with check (id = auth.uid());

create policy if not exists "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid());

-- Savings goal policies
create policy if not exists "goal_select_own"
  on public.savings_goal for select
  using (user_id = auth.uid());

create policy if not exists "goal_insert_own"
  on public.savings_goal for insert
  with check (user_id = auth.uid());

create policy if not exists "goal_update_own"
  on public.savings_goal for update
  using (user_id = auth.uid());

-- Debt policies
create policy if not exists "debt_select_own"
  on public.debt for select
  using (user_id = auth.uid());

create policy if not exists "debt_insert_own"
  on public.debt for insert
  with check (user_id = auth.uid());

create policy if not exists "debt_update_own"
  on public.debt for update
  using (user_id = auth.uid());

-- RPC to complete onboarding atomically
create or replace function public.complete_onboarding(
  p_currency text,
  p_focus text,
  p_goal_name text,
  p_goal_target numeric,
  p_debt_total numeric default 0
) returns void
language plpgsql
security definer
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.profiles (id, currency, focus, onboarding_complete, xp, coins, streak, total_savings, total_debt, net_worth)
  values (uid, p_currency, p_focus, true, 0, 0, 0, 0, coalesce(p_debt_total,0), 0 - coalesce(p_debt_total,0))
  on conflict (id)
  do update set
    currency = excluded.currency,
    focus = excluded.focus,
    onboarding_complete = true,
    total_debt = excluded.total_debt,
    net_worth = excluded.net_worth;

  insert into public.savings_goal (user_id, name, target_amount, current_amount)
  values (uid, p_goal_name, coalesce(p_goal_target,0), 0)
  on conflict (user_id)
  do update set name = excluded.name, target_amount = excluded.target_amount;

  if coalesce(p_debt_total,0) > 0 then
    insert into public.debt (user_id, total) values (uid, p_debt_total);
  end if;
end; $$;

-- Allow authenticated users to execute RPC
grant execute on function public.complete_onboarding(text, text, text, numeric, numeric) to authenticated;
