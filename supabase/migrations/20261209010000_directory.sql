-- אינדקס אנשי מקצוע: הכשרה במיינדפולנס והצהרת אתיקה
alter table public.instructors
  add column if not exists training text,
  add column if not exists ethics_accepted_at timestamptz;

-- הגשה עצמית מחייבת הצהרת אתיקה
drop policy if exists submit on public.instructors;
create policy submit on public.instructors for insert with check (
  auth.uid() is not null and submitted_by = auth.uid() and status = 'pending'
  and is_educare_affiliated = false and ethics_accepted_at is not null and not is_blocked()
);

-- דיווחים מהקהל על פרופיל, מרחב או פעילות. רק מנהל רואה ומטפל.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (item_type in ('instructor','venue','event')),
  item_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 2000),
  reporter_id uuid references auth.users(id) on delete set null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy report_insert on public.reports for insert
  with check (auth.uid() is not null and reporter_id = auth.uid() and handled = false and not is_blocked());
create policy admin_all on public.reports for all using (is_admin()) with check (is_admin());
create index if not exists reports_open_idx on public.reports (handled, created_at desc);
