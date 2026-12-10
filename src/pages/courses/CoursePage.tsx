import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { SITE_NAME } from '../../app/siteMap';
import { formatDuration, LEVELS } from '../../lib/practices';
import { renderBody } from '../../lib/text';
import { COURSE_FIELDS, LESSON_FIELDS, loadCompleted, type Course, type Lesson, DONATE_URL } from './courses';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import './courses.css';

export default function CoursePage() {
  const { id } = useParams();
  const { session } = useAuth();
  const [c, setC] = useState<Course | null | undefined>(undefined);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    setC(undefined);
    supabase.from('courses').select(COURSE_FIELDS).eq('id', id!).maybeSingle().then(({ data }) => {
      const course = (data as Course) ?? null;
      setC(course);
      if (course) document.title = `${course.title} | ${SITE_NAME}`;
    });
    supabase.from('lessons').select(LESSON_FIELDS).eq('course_id', id!).order('position').then(({ data }) => setLessons((data as Lesson[]) ?? []));
  }, [id]);

  useEffect(() => {
    loadCompleted(session?.user.id, lessons.map((l) => l.id)).then(setDone);
  }, [session, lessons]);

  if (c === undefined) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (c === null) {
    return (
      <section className="container page">
        <h1>הקורס לא נמצא</h1>
        <Link to="/courses" className="btn btn-primary">לכל הקורסים</Link>
      </section>
    );
  }

  const total = lessons.length;
  const completed = lessons.filter((l) => done.has(l.id)).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const next = lessons.find((l) => !done.has(l.id)) ?? lessons[0];
  const paidLocked = c.price_type === 'paid';

  return (
    <article className="container page practice-page">
      <p><Link to="/courses">קורסים</Link></p>
      <div className="practice-badges">
        <span className="badge">{c.is_dana ? 'קורס בדאנה' : c.price_type === 'free' ? 'קורס חינמי' : 'קורס בתשלום'}</span>
        {c.level && <span className="badge">{LEVELS[c.level] ?? c.level}</span>}
        {c.is_sample && <span className="badge">תוכן לדוגמה</span>}
      </div>
      <h1>{c.title}</h1>
      {c.cover_url && <img src={c.cover_url} alt="" className="course-hero" />}

      {session && total > 0 && (
        <div className="progress-box card">
          <div className="progress-label"><span>ההתקדמות שלי</span><span><bdi>{completed}</bdi> מתוך <bdi>{total}</bdi> שיעורים</span></div>
          <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="התקדמות בקורס">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          {pct === 100 && <p className="course-done">כל הכבוד, הקורס הושלם.{c.has_certificate ? ' התעודה תהיה זמינה כאן בקרוב.' : ''}</p>}
        </div>
      )}

      {next && (
        <div className="practice-actions">
          <Link to={`/courses/${c.id}/${next.id}`} className="btn btn-primary">{completed > 0 && pct < 100 ? 'המשך מהשיעור הבא' : 'התחלת הקורס'}</Link>
          {!session && <Link to="/login" className="btn btn-secondary">כניסה כדי לשמור התקדמות</Link>}
        </div>
      )}

      {c.is_dana && (
        <div className="notice dana-note">
          <p style={{ margin: 0 }}>
            הקורס ניתן בדאנה, ברוח מסורת הנתינה: הצפייה פתוחה לכולם, ומי שרוצה ויכול מוזמן לתמוך בעבודת העמותה בתרומה לפי בחירתו.{' '}
            <a href={DONATE_URL} target="_blank" rel="noopener noreferrer">לתרומה<span className="visually-hidden"> (נפתח בחלון חדש)</span></a>
          </p>
        </div>
      )}

      {c.description && <div className="article-body">{renderBody(c.description)}</div>}

      <section aria-labelledby="ls-h" className="similar">
        <h2 id="ls-h">שיעורי הקורס</h2>
        {total === 0 ? (
          <p className="muted">{paidLocked ? 'השיעורים ייפתחו עם פתיחת ההרשמה לקורס.' : 'השיעורים בהכנה.'}</p>
        ) : (
          <ol className="lesson-list">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link to={`/courses/${c.id}/${l.id}`} className="card similar-item">
                  <span>
                    <span className={done.has(l.id) ? 'lesson-check on' : 'lesson-check'} aria-hidden="true">{done.has(l.id) ? '✓' : l.position}</span>
                    {l.title}
                    {done.has(l.id) && <span className="visually-hidden"> (הושלם)</span>}
                  </span>
                  <span className="muted">{formatDuration(l.duration_sec)}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  );
}
