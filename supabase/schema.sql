-- Create a table for public profiles
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create a table for simulation configurations
create table simulations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  current_age integer not null default 25,
  retirement_age integer not null default 60, -- Freedom Age
  current_savings numeric not null default 0,
  monthly_income numeric not null default 0,
  monthly_spend numeric not null default 0,
  annual_return_rate numeric not null default 0.07,
  inflation_rate numeric not null default 0.03,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create a table for life events (buying a house, car, etc.)
create table simulation_events (
  id uuid default gen_random_uuid() primary key,
  simulation_id uuid references simulations(id) on delete cascade not null,
  name text not null,
  age integer not null,
  cost numeric not null,
  type text not null, -- 'one-time', 'recurring_expense', 'income_stream'
  is_recurring boolean default false,
  end_age integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;
alter table simulations enable row level security;
alter table simulation_events enable row level security;

-- Policies
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

create policy "Users can view own simulations." on simulations
  for select using (auth.uid() = user_id);

create policy "Users can insert own simulations." on simulations
  for insert with check (auth.uid() = user_id);

create policy "Users can update own simulations." on simulations
  for update using (auth.uid() = user_id);

create policy "Users can view own simulation events." on simulation_events
  for select using (
    exists (
      select 1 from simulations
      where simulations.id = simulation_events.simulation_id
      and simulations.user_id = auth.uid()
    )
  );

create policy "Users can insert own simulation events." on simulation_events
  for insert with check (
    exists (
      select 1 from simulations
      where simulations.id = simulation_events.simulation_id
      and simulations.user_id = auth.uid()
    )
  );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  
  -- Create a default simulation for the new user
  insert into public.simulations (user_id)
  values (new.id);
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
