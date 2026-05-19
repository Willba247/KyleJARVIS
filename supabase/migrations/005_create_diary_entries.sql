create table if not exists diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  content jsonb not null default '{}',
  mood smallint check (mood >= 1 and mood <= 5),
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint diary_entries_user_date_unique unique (user_id, date)
);

create index if not exists diary_entries_user_id_idx on diary_entries(user_id);
create index if not exists diary_entries_date_idx on diary_entries(date desc);

alter table diary_entries enable row level security;

create policy "Users can view their own diary entries"
  on diary_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own diary entries"
  on diary_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own diary entries"
  on diary_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own diary entries"
  on diary_entries for delete
  using (auth.uid() = user_id);
