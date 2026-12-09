-- בדיקות הרשאה (RLS) לפורטל המיינדפולנס.
-- רצות ב-CI מול Supabase מקומי, בתוך טרנזקציה שמתבטלת בסוף. כל כישלון עוצר עם "FAIL".
\set ON_ERROR_STOP on
begin;

-- ===== הכנה (כמנהל המערכת) =====
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local', '{}'),
  ('00000000-0000-0000-0000-00000000000b', 'user@test.local', '{}'),
  ('00000000-0000-0000-0000-00000000000c', 'blocked@test.local', '{}');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set is_blocked = true where id = '00000000-0000-0000-0000-00000000000c';

insert into public.courses (id, title, price_type, status) values
  ('10000000-0000-0000-0000-000000000001', 'קורס בתשלום', 'paid', 'published'),
  ('10000000-0000-0000-0000-000000000002', 'קורס טיוטה', 'free', 'draft');
insert into public.lessons (course_id, position, title, is_preview) values
  ('10000000-0000-0000-0000-000000000001', 1, 'שיעור סגור', false),
  ('10000000-0000-0000-0000-000000000001', 2, 'שיעור לדוגמה', true);
insert into public.practices (title, status) values ('תרגול מפורסם', 'published'), ('תרגול טיוטה', 'draft');
insert into public.saved_items (user_id, item_type, item_id) values
  ('00000000-0000-0000-0000-00000000000a', 'course', '10000000-0000-0000-0000-000000000001');

-- ===== גולש אנונימי =====
set local role anon;
select set_config('request.jwt.claims', '', true);

do $$ begin
  if (select count(*) from public.practices) <> 1 then raise exception 'FAIL: אנונימי רואה טיוטות תרגול'; end if;
  if (select count(*) from public.courses) <> 1 then raise exception 'FAIL: אנונימי רואה קורס טיוטה'; end if;
  if (select count(*) from public.lessons) <> 1 then raise exception 'FAIL: אנונימי רואה שיעור בתשלום'; end if;
  if (select count(*) from public.profiles) <> 0 then raise exception 'FAIL: אנונימי רואה פרופילים'; end if;
  if (select count(*) from public.newsletter_subscribers) <> 0 then raise exception 'FAIL: אנונימי רואה מנויי מגזין'; end if;
end $$;

do $$ declare blocked boolean := false; begin
  begin
    insert into public.jobs (title, org_name, contact_email, expires_at) values ('x', 'x', 'x@x', '2030-01-01');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: אנונימי הצליח לפרסם משרה'; end if;
end $$;

do $$ declare blocked boolean := false; begin
  begin
    insert into public.reports (item_type, item_id, reason) values ('venue', gen_random_uuid(), 'ספאם');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: גולש אנונימי שלח דיווח'; end if;
end $$;

-- ===== משתמש רגיל =====
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

do $$ begin
  if (select count(*) from public.lessons) <> 1 then raise exception 'FAIL: משתמש בלי גישה רואה שיעור סגור'; end if;
  if (select count(*) from public.saved_items) <> 0 then raise exception 'FAIL: משתמש רואה שמורים של משתמש אחר'; end if;
  if (select count(*) from public.profiles) <> 1 then raise exception 'FAIL: משתמש רואה פרופילים של אחרים'; end if;
end $$;

do $$ declare blocked boolean := false; begin
  begin
    update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000b';
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: משתמש מינה את עצמו למנהל'; end if;
end $$;

do $$ declare blocked boolean := false; begin
  begin
    insert into public.course_access (user_id, course_id, source)
      values ('00000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-000000000001', 'scholarship');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: משתמש נתן לעצמו גישה לקורס'; end if;
end $$;

do $$ declare blocked boolean := false; begin
  begin
    insert into public.instructors (profile_type, name, status, submitted_by)
      values ('teacher', 'x', 'approved', '00000000-0000-0000-0000-00000000000b');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: משתמש פרסם איש מקצוע מאושר בלי אישור'; end if;
end $$;

-- הגשה ממתינה מותרת, אבל לא נראית לציבור
insert into public.instructors (profile_type, name, submitted_by, ethics_accepted_at)
  values ('teacher', 'הגשה ממתינה', '00000000-0000-0000-0000-00000000000b', now());
do $$ begin
  if (select count(*) from public.instructors) <> 0 then raise exception 'FAIL: הגשה ממתינה נראית לפני אישור'; end if;
end $$;

-- הגשה בלי הצהרת אתיקה נחסמת
do $$ declare blocked boolean := false; begin
  begin
    insert into public.instructors (profile_type, name, submitted_by)
      values ('teacher', 'בלי אתיקה', '00000000-0000-0000-0000-00000000000b');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: הגשה לאינדקס בלי הצהרת אתיקה'; end if;
end $$;

-- דיווח: משתמש יכול לדווח, לא יכול לקרוא דיווחים
insert into public.reports (item_type, item_id, reason, reporter_id)
  values ('instructor', gen_random_uuid(), 'פרטים שגויים', '00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.reports) <> 0 then raise exception 'FAIL: משתמש רגיל קורא דיווחים'; end if;
end $$;

-- ===== משתמש חסום =====
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);

do $$ declare blocked boolean := false; begin
  begin
    insert into public.forum_threads (category_id, user_id, title, body)
      select id, '00000000-0000-0000-0000-00000000000c', 'x', 'x' from public.forum_categories limit 1;
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL: משתמש חסום כתב בפורום'; end if;
end $$;

-- ===== מנהל =====
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

do $$ begin
  if (select count(*) from public.practices) <> 2 then raise exception 'FAIL: מנהל לא רואה טיוטות'; end if;
  if (select count(*) from public.instructors where status = 'pending') <> 1 then raise exception 'FAIL: מנהל לא רואה הגשות ממתינות'; end if;
  if (select count(*) from public.reports) <> 1 then raise exception 'FAIL: מנהל לא רואה דיווחים'; end if;
end $$;

reset role;
select 'כל בדיקות ההרשאה עברו' as result;
rollback;
