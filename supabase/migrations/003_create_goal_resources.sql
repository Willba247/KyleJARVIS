create table if not exists goal_resources (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  url text,
  type text not null check (type in ('course', 'paper', 'contact', 'tool', 'other')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists goal_resources_goal_id_idx on goal_resources(goal_id);
create index if not exists goal_resources_user_id_idx on goal_resources(user_id);

alter table goal_resources enable row level security;

create policy "Users can view their own goal resources"
  on goal_resources for select
  using (auth.uid() = user_id);

create policy "Users can insert their own goal resources"
  on goal_resources for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own goal resources"
  on goal_resources for delete
  using (auth.uid() = user_id);
