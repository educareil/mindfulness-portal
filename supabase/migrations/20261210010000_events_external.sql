-- לוח הפעילות: פעילויות שנאספו ממקורות ציבוריים (מיפוי Educare ומשימת האיסוף השבועית)
alter table public.events
  add column if not exists host_name text,          -- מנחה או מורה, כשאין רשומה באינדקס אנשי המקצוע
  add column if not exists organizer_name text,     -- הארגון המארגן
  add column if not exists schedule_text text,      -- מועד חופשי, למשל "רביעי 18:00-20:30"
  add column if not exists time_known boolean not null default true,  -- false: ידוע רק התאריך
  add column if not exists method text,             -- MBSR, MBCT, ריטריט שתיקה
  add column if not exists source_name text,        -- מאיפה נאסף המידע, למשל tovana.org.il
  add column if not exists source_ref text;         -- מזהה השורה בגיליון המיפוי

create unique index if not exists events_source_ref_key on public.events (source_ref);
