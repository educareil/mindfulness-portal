-- מייל ברוכים הבאים: מתי נשלח, כדי לשלוח פעם אחת בלבד
alter table public.profiles add column if not exists welcome_sent_at timestamptz;

-- משתמשים שכבר קיימים לא יקבלו מייל ברוכים הבאים רטרואקטיבית
update public.profiles set welcome_sent_at = now() where welcome_sent_at is null;
