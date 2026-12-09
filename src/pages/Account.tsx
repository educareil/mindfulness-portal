import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { formatDuration } from '../lib/practices';
import './forms.css';
import './practices/practices.css';
import './courses/courses.css';
import './account.css';

const roleLabel = { user: 'משתמש', instructor: 'איש מקצוע', admin: 'מנהל' } as const;

type SavedRow = { item_type: 'practice' | 'article' | 'course'; item_id: string; created_at: string };
type SavedItem = { type: SavedRow['item_type']; id: string; title: string; meta: string };
type MyCourse = { id: string; title: string; total: number; done: number; nextLessonId: string | null };

const TYPE_LABEL = { practice: 'תרגול', article: 'מאמר', course: 'קורס' } as const;
const TYPE_PATH = { practice: '/practices', article: '/knowledge', course: '/courses' } as const;

export default function Account() {
  const { session, profile, signOut, updateDisplayName } = useAuth();
  const userId = session?.user.id;
  const [saved, setSaved] = useState<SavedItem[] | null>(null);
  const [courses, setCourses] = useState<MyCourse[] | null>(null);
  const [name, setName] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameMsg, setNameMsg] = useState<string | null>(null);

  // פריטים שמורים: שליפת השורות ואז הכותרות מכל טבלה
  useEffect(() => {
    if (!userId) return;
    (async () => {
      const { data } = await supabase.from('saved_items').select('item_type, item_id, created_at').eq('user_id', userId).order('created_at', { ascending: false });
      const rows = (data as SavedRow[]) ?? [];
      const ids = (t: SavedRow['item_type']) => rows.filter((r) => r.item_type === t).map((r) => r.item_id);
      const [p, a, c] = await Promise.all([
        ids('practice').length ? supabase.from('practices').select('id, title, duration_sec').in('id', ids('practice')) : Promise.resolve({ data: [] }),
        ids('article').length ? supabase.from('articles').select('id, title').in('id', ids('article')) : Promise.resolve({ data: [] }),
        ids('course').length ? supabase.from('courses').select('id, title').in('id', ids('course')) : Promise.resolve({ data: [] }),
      ]);
      const byId = new Map<string, SavedItem>();
      (p.data ?? []).forEach((r: { id: string; title: string; duration_sec?: number | null }) => byId.set(r.id, { type: 'practice', id: r.id, title: r.title, meta: formatDuration(r.duration_sec ?? null) }));
      (a.data ?? []).forEach((r: { id: string; title: string }) => byId.set(r.id, { type: 'article', id: r.id, title: r.title, meta: '' }));
      (c.data ?? []).forEach((r: { id: string; title: string }) => byId.set(r.id, { type: 'course', id: r.id, title: r.title, meta: '' }));
      // פריט שהוסר מהאתר לא מוצג
      setSaved(rows.map((r) => byId.get(r.item_id)).filter(Boolean) as SavedItem[]);
    })();
  }, [userId]);

  // קורסים שהתחלתי: לפי שיעורים שסומנו כהושלמו
  useEffect(() => {
    if (!userId) return;
    (async () => {
      const { data: prog } = await supabase.from('lesson_progress').select('lesson_id, lessons(course_id)').eq('user_id', userId);
      const courseIds = [...new Set(((prog ?? []) as unknown as { lessons: { course_id: string } | null }[]).map((r) => r.lessons?.course_id).filter(Boolean) as string[])];
      if (courseIds.length === 0) { setCourses([]); return; }
      const doneIds = new Set((prog ?? []).map((r) => r.lesson_id as string));
      const [{ data: cs }, { data: ls }] = await Promise.all([
        supabase.from('courses').select('id, title').in('id', courseIds),
        supabase.from('lessons').select('id, course_id, position').in('course_id', courseIds).order('position'),
      ]);
      setCourses(((cs ?? []) as { id: string; title: string }[]).map((c) => {
        const lessons = ((ls ?? []) as { id: string; course_id: string }[]).filter((l) => l.course_id === c.id);
        return {
          id: c.id,
          title: c.title,
          total: lessons.length,
          done: lessons.filter((l) => doneIds.has(l.id)).length,
          nextLessonId: lessons.find((l) => !doneIds.has(l.id))?.id ?? null,
        };
      }));
    })();
  }, [userId]);

  const unsave = async (item: SavedItem) => {
    if (!userId) return;
    await supabase.from('saved_items').delete().eq('user_id', userId).eq('item_type', item.type).eq('item_id', item.id);
    setSaved((s) => (s ?? []).filter((x) => !(x.id === item.id && x.type === item.type)));
  };

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await updateDisplayName(name.trim());
    setNameMsg(ok ? 'השם עודכן.' : 'אופס, העדכון נכשל. נסו שוב.');
    if (ok) setEditingName(false);
  };

  return (
    <section className="container page account">
      <h1>האזור האישי</h1>

      <section className="card" aria-labelledby="me-h">
        <h2 id="me-h">הפרטים שלי</h2>
        {nameMsg && <p role="status" className="banner">{nameMsg}</p>}
        {editingName ? (
          <form onSubmit={saveName} className="stack-form name-form">
            <div className="field"><label htmlFor="dn">שם לתצוגה</label><input id="dn" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="practice-actions">
              <button type="submit" className="btn btn-primary btn-sm">שמירה</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingName(false)}>ביטול</button>
            </div>
          </form>
        ) : (
          <dl className="data-list">
            <dt>שם</dt>
            <dd>
              {profile?.display_name || 'לא הוגדר'}{' '}
              <button type="button" className="link-button" onClick={() => { setName(profile?.display_name ?? ''); setNameMsg(null); setEditingName(true); }}>עריכה</button>
            </dd>
            <dt>מייל</dt>
            <dd><bdi>{session?.user.email}</bdi></dd>
            <dt>סוג חשבון</dt>
            <dd>{profile ? roleLabel[profile.role] : 'לא נמצא פרופיל'}</dd>
          </dl>
        )}
        <div className="practice-actions" style={{ marginBottom: 0 }}>
          {profile?.role === 'admin' && <Link to="/admin" className="btn btn-primary">לממשק הניהול</Link>}
          <button type="button" className="btn btn-secondary" onClick={signOut}>יציאה</button>
        </div>
      </section>

      <section className="account-block" aria-labelledby="courses-h">
        <h2 id="courses-h">הקורסים שלי</h2>
        {courses === null ? <p className="muted">טוען...</p> : courses.length === 0 ? (
          <p className="muted">עוד לא התחלת קורס. <Link to="/courses">לרשימת הקורסים</Link>.</p>
        ) : (
          <ul className="account-list">
            {courses.map((c) => {
              const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
              return (
                <li key={c.id} className="card">
                  <div className="progress-label"><Link to={`/courses/${c.id}`}>{c.title}</Link><span><bdi>{c.done}</bdi> מתוך <bdi>{c.total}</bdi></span></div>
                  <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`התקדמות בקורס ${c.title}`}>
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  {c.nextLessonId ? (
                    <Link to={`/courses/${c.id}/${c.nextLessonId}`} className="btn btn-primary btn-sm account-cta">להמשך הקורס</Link>
                  ) : (
                    <p className="course-done">הקורס הושלם.</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="account-block" aria-labelledby="saved-h">
        <h2 id="saved-h">שמרתי</h2>
        {saved === null ? <p className="muted">טוען...</p> : saved.length === 0 ? (
          <p className="muted">עוד לא שמרת כלום. בעמוד של כל תרגול או מאמר יש כפתור "שמירה לאזור האישי".</p>
        ) : (
          <ul className="account-list">
            {saved.map((s) => (
              <li key={`${s.type}-${s.id}`} className="card saved-row">
                <span>
                  <span className="badge">{TYPE_LABEL[s.type]}</span>{' '}
                  <Link to={`${TYPE_PATH[s.type]}/${s.id}`}>{s.title}</Link>
                  {s.meta && <span className="muted">, {s.meta}</span>}
                </span>
                <button type="button" className="link-button" onClick={() => unsave(s)} aria-label={`הסרת ${s.title} מהשמורים`}>הסרה</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
