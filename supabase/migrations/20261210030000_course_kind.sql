-- הבחנה בין קורס לבין תוכן נוסף (כנס, פודקאסט, הקלטות) בדף הקורסים
alter table public.courses
  add column if not exists content_kind text not null default 'course'
  check (content_kind in ('course','content'));

update public.courses set content_kind = 'content'
where title in ('בקשיבות: כתב העת לפסיכותרפיה מבוססת מיינדפולנס',
                'חמלה בפעולה: כנס החינוך הישראלי לחמלה וסובלנות');
