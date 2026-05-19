create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_goals
  before update on goals
  for each row execute function set_updated_at();

create trigger set_updated_at_milestones
  before update on milestones
  for each row execute function set_updated_at();

create trigger set_updated_at_deadlines
  before update on deadlines
  for each row execute function set_updated_at();

create trigger set_updated_at_diary_entries
  before update on diary_entries
  for each row execute function set_updated_at();

create trigger set_updated_at_recommendations
  before update on recommendations
  for each row execute function set_updated_at();

create trigger set_updated_at_calendar_events
  before update on calendar_events
  for each row execute function set_updated_at();
