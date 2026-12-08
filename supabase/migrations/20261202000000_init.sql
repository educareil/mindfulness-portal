-- פורטל המיינדפולנס של Educare: סכמה ראשונית
-- migration 0001, טיוטה לבדיקה לפני הרצה (2.12.2026)
-- פרויקט Supabase נפרד. אין קשר למערכת הפסיכותרפיה.

create extension if not exists pgcrypto;

-- ============ טבלאות קוד ============
create table public.audiences (slug text primary key, label text not null, position int not null default 0);
create table public.age_ranges (slug text primary key, label text not null, position int not null default 0);
create table public.needs (slug text primary key, label text not null, position int not null default 0);
create table public.practice_categories (slug text primary key, label text not null, position int not null default 0);

-- ============ משתמשים ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role text not null default 'user' check (role in ('user','instructor','admin')),
  avatar_url text,
  bio text,
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- תצוגה ציבורית מצומצמת (שם תצוגה בלבד, בלי מייל) לפורום ולפרופילים
create view public.public_profiles with (security_invoker = false) as
  select id, display_name, avatar_url from public.profiles;

-- ============ פונקציות עזר ============
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_blocked() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_blocked from profiles where id = auth.uid()), false);
$$;

-- profile אוטומטי בהרשמה
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- משתמש לא משנה לעצמו role או is_blocked
create or replace function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() ריק = SQL Editor או service role (למשל מינוי המנהל הראשון)
  if auth.uid() is not null and not is_admin() and (new.role is distinct from old.role or new.is_blocked is distinct from old.is_blocked) then
    raise exception 'not allowed';
  end if;
  return new;
end; $$;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ============ תוכן ============
create table public.practices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  intro text,
  body text,
  audio_path text,            -- נתיב ב-Storage: public-audio או premium-audio
  duration_sec int,
  category text references public.practice_categories(slug),
  needs text[] not null default '{}',
  audiences text[] not null default '{}',
  age_ranges text[] not null default '{}',
  level text check (level in ('beginner','intermediate','advanced')),
  guide_name text,
  is_premium boolean not null default false,
  is_featured boolean not null default false,   -- תרגול היום
  is_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  body text,
  kind text not null check (kind in ('article','academic','research_summary')),
  source_name text,
  source_url text,
  source_year int,
  author_name text,
  audiences text[] not null default '{}',
  is_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  constraint research_needs_source check (kind <> 'research_summary' or (source_url is not null and source_year is not null))
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  cover_url text,
  audiences text[] not null default '{}',
  level text,
  price_type text not null default 'free' check (price_type in ('free','paid')),
  price_ils numeric(10,2),
  member_price_ils numeric(10,2),
  allow_open_price boolean not null default false,
  open_price_floor_ils numeric(10,2),
  has_certificate boolean not null default false,
  is_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  position int not null,
  title text not null,
  body text,
  audio_path text,
  video_id text,              -- מזהה ב-Bunny Stream; קישור חתום נוצר ב-Edge Function
  duration_sec int,
  is_preview boolean not null default false,
  unique (course_id, position)
);

create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.saved_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('practice','article','course')),
  item_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

-- ============ אינדקסים ולוחות ============
create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references auth.users(id) on delete set null,
  profile_type text not null check (profile_type in ('teacher','therapist','academic')),
  name text not null,
  photo_url text,
  bio text,
  credentials text,
  specialties text[] not null default '{}',
  audiences text[] not null default '{}',
  city text,
  online boolean not null default false,
  contact_email text,
  website_url text,
  is_educare_affiliated boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  approved_at timestamptz,
  renewal_due date,
  created_at timestamptz not null default now()
);

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references auth.users(id) on delete set null,
  name text not null,
  kind text not null check (kind in ('clinic','practice_space','retreat_center')),
  city text,
  address text,
  description text,
  photos text[] not null default '{}',
  contact text,
  website_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('course','workshop','training','retreat','conference')),
  title text not null,
  description text,
  instructor_id uuid references public.instructors(id) on delete set null,
  venue_id uuid references public.venues(id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  price_text text,
  registration_url text,
  audiences text[] not null default '{}',
  is_educare boolean not null default false,
  submitter_contact text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references auth.users(id) on delete set null,
  title text not null,
  org_name text not null,
  description text,
  city text,
  contact_email text not null,
  expires_at date not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

-- ============ פורום ============
create table public.forum_categories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  position int not null default 0
);

create table public.forum_threads (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.forum_categories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  body text not null check (char_length(body) <= 5000),
  is_locked boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.forum_threads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) <= 5000),
  flagged_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============ מגזין, מנויים ורכישות ============
create table public.newsletter_issues (
  id uuid primary key default gen_random_uuid(),
  month_label text not null,
  title text not null,
  intro text,
  body text,
  sent_at timestamptz
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  consent_at timestamptz not null default now(),
  confirmed_at timestamptz,          -- אישור הרשמה כפול; שולחים רק למי שאישר
  unsubscribed_at timestamptz,
  unsubscribe_token uuid not null default gen_random_uuid()
);

create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tier text not null default 'free' check (tier in ('free','member')),
  amount_ils numeric(10,2),
  grow_transaction_id text,
  status text not null default 'active' check (status in ('active','cancelled','expired')),
  started_at timestamptz not null default now(),
  renews_at timestamptz
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  amount_ils numeric(10,2) not null,
  grow_transaction_id text not null unique,     -- מונע עיבוד כפול
  status text not null default 'paid' check (status in ('paid','refunded')),
  created_at timestamptz not null default now()
);

create table public.course_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  source text not null check (source in ('purchase','membership','scholarship')),
  expires_at timestamptz,
  granted_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table public.webhook_log (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'grow',
  transaction_id text,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  status text not null default 'received' check (status in ('received','processed','rejected','error')),
  error text
);

-- ============ פונקציות שתלויות בטבלאות המנויים והגישה ============
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from subscriptions
    where user_id = auth.uid() and tier = 'member' and status = 'active'
      and (renews_at is null or renews_at > now())
  );
$$;

create or replace function public.has_course_access(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from course_access
    where user_id = auth.uid() and course_id = c
      and (expires_at is null or expires_at > now())
  );
$$;

-- ============ אינדקסים לביצועים ============
create index on public.practices (status, published_at desc);
create index on public.practices using gin (audiences);
create index on public.practices using gin (needs);
create index on public.articles (status, kind);
create index on public.instructors (status, city);
create index on public.events (status, starts_at);
create index on public.jobs (status, expires_at);
create index on public.forum_threads (category_id, created_at desc);
create index on public.forum_posts (thread_id, created_at);
create index on public.webhook_log (transaction_id);

-- ============ RLS ============
alter table public.audiences enable row level security;
alter table public.age_ranges enable row level security;
alter table public.needs enable row level security;
alter table public.practice_categories enable row level security;
alter table public.profiles enable row level security;
alter table public.practices enable row level security;
alter table public.articles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.saved_items enable row level security;
alter table public.instructors enable row level security;
alter table public.venues enable row level security;
alter table public.events enable row level security;
alter table public.jobs enable row level security;
alter table public.forum_categories enable row level security;
alter table public.forum_threads enable row level security;
alter table public.forum_posts enable row level security;
alter table public.newsletter_issues enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.purchases enable row level security;
alter table public.course_access enable row level security;
alter table public.webhook_log enable row level security;

-- טבלאות קוד: קריאה לכולם, כתיבה למנהל
create policy read_all on public.audiences for select using (true);
create policy admin_all on public.audiences for all using (is_admin()) with check (is_admin());
create policy read_all on public.age_ranges for select using (true);
create policy admin_all on public.age_ranges for all using (is_admin()) with check (is_admin());
create policy read_all on public.needs for select using (true);
create policy admin_all on public.needs for all using (is_admin()) with check (is_admin());
create policy read_all on public.practice_categories for select using (true);
create policy admin_all on public.practice_categories for all using (is_admin()) with check (is_admin());
create policy read_all on public.forum_categories for select using (true);
create policy admin_all on public.forum_categories for all using (is_admin()) with check (is_admin());

-- profiles: כל אחד רואה ומעדכן את שלו; מנהל הכול
create policy own_read on public.profiles for select using (id = auth.uid() or is_admin());
create policy own_update on public.profiles for update using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

-- תוכן: מפורסם לכולם, טיוטות למנהל
create policy published_read on public.practices for select using (status = 'published' or is_admin());
create policy admin_all on public.practices for all using (is_admin()) with check (is_admin());
create policy published_read on public.articles for select using (status = 'published' or is_admin());
create policy admin_all on public.articles for all using (is_admin()) with check (is_admin());
create policy published_read on public.courses for select using (status = 'published' or is_admin());
create policy admin_all on public.courses for all using (is_admin()) with check (is_admin());

-- שיעורים: שיעור לדוגמה וקורס חינמי לכולם; קורס בתשלום רק למי שיש לו גישה
create policy lesson_read on public.lessons for select using (
  is_admin() or exists (
    select 1 from public.courses c
    where c.id = lessons.course_id and c.status = 'published'
      and (lessons.is_preview or c.price_type = 'free' or has_course_access(c.id))
  )
);
create policy admin_all on public.lessons for all using (is_admin()) with check (is_admin());

-- נתונים אישיים
create policy own_all on public.lesson_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_all on public.saved_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- אינדקסים ולוחות: מאושר לכולם; הגשה נכנסת רק כ-pending; מנהל הכול
create policy approved_read on public.instructors for select using (status = 'approved' or is_admin());
create policy submit on public.instructors for insert with check (auth.uid() is not null and submitted_by = auth.uid() and status = 'pending' and is_educare_affiliated = false and not is_blocked());
create policy admin_all on public.instructors for all using (is_admin()) with check (is_admin());

create policy approved_read on public.venues for select using (status = 'approved' or is_admin());
create policy submit on public.venues for insert with check (auth.uid() is not null and submitted_by = auth.uid() and status = 'pending' and not is_blocked());
create policy admin_all on public.venues for all using (is_admin()) with check (is_admin());

create policy approved_read on public.events for select using (status = 'approved' or is_admin());
create policy submit on public.events for insert with check (auth.uid() is not null and submitted_by = auth.uid() and status = 'pending' and is_educare = false and not is_blocked());
create policy admin_all on public.events for all using (is_admin()) with check (is_admin());

create policy approved_read on public.jobs for select using ((status = 'approved' and expires_at >= current_date) or is_admin());
create policy submit on public.jobs for insert with check (auth.uid() is not null and submitted_by = auth.uid() and status = 'pending' and not is_blocked());
create policy admin_all on public.jobs for all using (is_admin()) with check (is_admin());

-- פורום: קריאה לכולם; כתיבה למחוברים שלא חסומים, לא בשרשור נעול
create policy read_all on public.forum_threads for select using (true);
create policy write_own on public.forum_threads for insert with check (user_id = auth.uid() and not is_blocked() and not is_locked);
create policy admin_all on public.forum_threads for all using (is_admin()) with check (is_admin());

create policy read_all on public.forum_posts for select using (true);
create policy write_own on public.forum_posts for insert with check (
  user_id = auth.uid() and not is_blocked() and flagged_at is null
  and exists (select 1 from public.forum_threads t where t.id = thread_id and not t.is_locked)
);
create policy admin_all on public.forum_posts for all using (is_admin()) with check (is_admin());

-- דיווח על תגובה: פונקציה ייעודית, כדי שמשתמש לא יערוך תגובות של אחרים
create or replace function public.flag_post(p uuid) returns void
language sql security definer set search_path = public as $$
  update forum_posts set flagged_at = now() where id = p and auth.uid() is not null;
$$;

-- מגזין
create policy sent_read on public.newsletter_issues for select using (sent_at is not null or is_admin());
create policy admin_all on public.newsletter_issues for all using (is_admin()) with check (is_admin());
-- הרשמה, אישור וביטול: רק דרך Edge Functions (newsletter-subscribe, newsletter-confirm, unsubscribe)
create policy admin_read on public.newsletter_subscribers for select using (is_admin());
-- ביטול הרשמה: Edge Function עם unsubscribe_token

-- מנויים, רכישות וגישה: קריאה עצמית בלבד; כתיבה רק מ-Edge Function עם service role
create policy own_read on public.subscriptions for select using (user_id = auth.uid() or is_admin());
create policy own_read on public.purchases for select using (user_id = auth.uid() or is_admin());
create policy own_read on public.course_access for select using (user_id = auth.uid() or is_admin());
create policy admin_grant on public.course_access for all using (is_admin()) with check (is_admin());  -- מלגות וגישה ידנית
create policy admin_read on public.webhook_log for select using (is_admin());

-- ============ Storage ============
insert into storage.buckets (id, name, public) values
  ('public-audio', 'public-audio', true),
  ('premium-audio', 'premium-audio', false),
  ('images', 'images', true)
on conflict (id) do nothing;

create policy "admin writes media" on storage.objects for all
  using (bucket_id in ('public-audio','premium-audio','images') and public.is_admin())
  with check (bucket_id in ('public-audio','premium-audio','images') and public.is_admin());
create policy "members read premium audio" on storage.objects for select
  using (bucket_id = 'premium-audio' and (public.is_member() or public.is_admin()));

-- ============ seed לטבלאות קוד ============
insert into public.audiences (slug, label, position) values
  ('all','לכולם',1),('parents','הורים ומשפחות',2),('educators','מורים ואנשי חינוך',3),
  ('therapists','אנשי טיפול',4),('teens','נוער',5),('kids','ילדים בליווי מבוגר',6),
  ('seniors','גיל שלישי',7),('beginners','מתחילים',8),('experienced','מתרגלים ותיקים',9),('researchers','חוקרים',10);
insert into public.age_ranges (slug, label, position) values
  ('6-9','6 עד 9',1),('10-13','10 עד 13',2),('14-18','14 עד 18',3),('adult','מבוגרים',4);
insert into public.needs (slug, label, position) values
  ('calm','רוגע',1),('sleep','שינה',2),('focus','ריכוז',3),('regulation','ויסות',4),('self-compassion','חמלה עצמית',5);
insert into public.practice_categories (slug, label, position) values
  ('breath','נשימה',1),('body-scan','סריקת גוף',2),('movement','תנועה',3),
  ('guided-imagery','דמיון מודרך',4),('compassion','חמלה',5),('everyday','קשב יומיומי',6);
insert into public.forum_categories (title, description, position) values
  ('מיינדפולנס למתחילים','שאלות ראשונות ותרגול בסיסי',1),
  ('הורות קשובה','תרגול ושיח להורים',2),
  ('מיינדפולנס בחינוך','כיתה, צוות ואקלים חינוכי',3),
  ('קהילה מקצועית','לאנשי מקצוע בתחום',4);
