-- קורסים מיוטיוב: סרטון יוטיוב בשיעור, וקורס "בדאנה" (צפייה פתוחה, תרומה לפי בחירה)
alter table public.lessons add column if not exists youtube_id text;
alter table public.lessons drop constraint if exists lessons_youtube_id_format;
alter table public.lessons add constraint lessons_youtube_id_format check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$');
alter table public.courses add column if not exists is_dana boolean not null default false;
alter table public.courses add column if not exists youtube_playlist_id text;
