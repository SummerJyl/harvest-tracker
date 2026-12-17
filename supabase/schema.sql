-- Run this in the Supabase SQL editor.

create table harvests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  harvested_on date not null default current_date,
  crop text not null,
  weight_lbs numeric(6,2) not null check (weight_lbs > 0),
  notes text,
  created_at timestamptz default now()
);

create table recipients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  name text not null,
  dropoff_hours text,
  accepted_items text
);

create table donations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  harvest_id uuid not null references harvests(id),
  recipient_id uuid not null references recipients(id),
  donated_on date not null default current_date,
  weight_lbs numeric(6,2) not null check (weight_lbs > 0)
);

-- Row-level security: each signed-in user sees only their own rows.
alter table harvests   enable row level security;
alter table recipients enable row level security;
alter table donations  enable row level security;

create policy "own harvests"   on harvests   for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own recipients" on recipients for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own donations"  on donations  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
