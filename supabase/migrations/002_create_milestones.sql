create table if not exists milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists milestones_goal_id_idx on milestones(goal_id);
create index if not exists milestones_user_id_idx on milestones(user_id);

alter table milestones enable row level security;

create policy "Users can view their own milestones"
  on milestones for select
  using (auth.uid() = user_id);

create policy "Users can insert their own milestones"
  on milestones for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own milestones"
  on milestones for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own milestones"
  on milestones for delete
  using (auth.uid() = user_id);
