create table if not exists calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  google_event_id text not null,
  title text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  location text,
  description text,
  calendar_id text,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint calendar_events_user_google_event_unique unique (user_id, google_event_id)
);

create index if not exists calendar_events_user_id_idx on calendar_events(user_id);
create index if not exists calendar_events_start_time_idx on calendar_events(start_time);

alter table calendar_events enable row level security;

create policy "Users can view their own calendar events"
  on calendar_events for select
  using (auth.uid() = user_id);

create policy "Users can insert their own calendar events"
  on calendar_events for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own calendar events"
  on calendar_events for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own calendar events"
  on calendar_events for delete
  using (auth.uid() = user_id);
