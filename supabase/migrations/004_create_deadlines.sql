create table if not exists deadlines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  date date not null,
  category text not null check (category in ('exam', 'hospital_application', 'research', 'course', 'other')),
  status text not null default 'upcoming' check (status in ('upcoming', 'submitted', 'completed', 'missed')),
  notes text,
  linked_goal_id uuid references goals(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists deadlines_user_id_idx on deadlines(user_id);
create index if not exists deadlines_date_idx on deadlines(date);
create index if not exists deadlines_linked_goal_id_idx on deadlines(linked_goal_id);

alter table deadlines enable row level security;

create policy "Users can view their own deadlines"
  on deadlines for select
  using (auth.uid() = user_id);

create policy "Users can insert their own deadlines"
  on deadlines for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own deadlines"
  on deadlines for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own deadlines"
  on deadlines for delete
  using (auth.uid() = user_id);
