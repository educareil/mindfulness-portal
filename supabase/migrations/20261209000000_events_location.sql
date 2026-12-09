-- לוח הפעילות: עיר ופורמט (מקוון או פרונטלי) לאירועים שאין להם מרחב באינדקס
alter table public.events
  add column if not exists city text,
  add column if not exists is_online boolean not null default false;

create index if not exists events_status_starts_idx on public.events (status, starts_at);
