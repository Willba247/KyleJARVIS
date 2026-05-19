create table if not exists recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  feedback text check (feedback in ('positive', 'negative', 'dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recommendations_user_id_idx on recommendations(user_id);
create index if not exists recommendations_created_at_idx on recommendations(created_at desc);

alter table recommendations enable row level security;

create policy "Users can view their own recommendations"
  on recommendations for select
  using (auth.uid() = user_id);

create policy "Users can insert their own recommendations"
  on recommendations for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own recommendations"
  on recommendations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own recommendations"
  on recommendations for delete
  using (auth.uid() = user_id);
