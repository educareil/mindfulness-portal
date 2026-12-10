import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { LEVELS, labelOf, useCodes } from '../../lib/practices';
import { COURSE_FIELDS, type Course } from './courses';
import '../practices/practices.css';
import './courses.css';

export default function Courses() {
  const codes = useCodes();
  const [courses, setCourses] = useState<(Course & { lessons: { count: number }[] })[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    supabase.from('courses').select(`${COURSE_FIELDS}, lessons(count)`).eq('status', 'published').order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(true);
        setCourses((data as unknown as (Course & { lessons: { count: number }[] })[]) ?? []);
      });
  }, []);

  type Row = Course & { lessons: { count: number }[] };
  const mainCourses = (courses ?? []).filter((c) => c.content_kind !== 'content');
  const extras = (courses ?? []).filter((c) => c.content_kind === 'content');

  const renderGrid = (list: Row[], unit: string) => (
    <ul className="practice-grid course-grid">
      {list.map((c) => (
        <li key={c.id}>
          <Link to={`/courses/${c.id}`} className="card practice-card course-card">
            {c.cover_url ? <img src={c.cover_url} alt="" className="course-cover" loading="lazy" /> : <span className="course-cover course-cover-blank" aria-hidden="true" />}
            <span className="practice-meta">
              <span>{c.is_dana ? 'בדאנה' : c.price_type === 'free' ? 'חינם' : 'בתשלום'}</span>
              <span>{c.lessons?.[0]?.count ?? 0} {unit}</span>
            </span>
            <span className="practice-title">{c.title}</span>
            {c.description && <span className="muted practice-intro">{c.description.split('\n')[0].slice(0, 140)}</span>}
            <span className="practice-tags">
              {c.level && <span className="badge">{LEVELS[c.level] ?? c.level}</span>}
              {c.audiences.filter((a) => a !== 'all').slice(0, 2).map((a) => <span key={a} className="badge">{labelOf(codes?.audiences, a)}</span>)}
              {c.is_sample && <span className="badge">תוכן לדוגמה</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="container page">
      <h1>קורסים</h1>
      <p className="muted lead-small">קורסים מקוונים, שיעור אחר שיעור, בקצב שלכם. ההתקדמות נשמרת באזור האישי.</p>
      <div aria-live="polite">
        {error && <p role="alert" className="form-error">לא הצלחנו לטעון את הקורסים. נסו לרענן את הדף.</p>}
        {courses === null ? (
          <p className="muted">טוען...</p>
        ) : courses.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>הקורסים הראשונים בהכנה ויעלו בקרוב.</p></div>
        ) : (
          <>
            {mainCourses.length > 0 && renderGrid(mainCourses, 'שיעורים')}
            {extras.length > 0 && (
              <section className="extra-content" aria-labelledby="extra-title">
                <h2 id="extra-title">תכנים נוספים</h2>
                <p className="muted lead-small">הקלטות מכנסים, פרקי פודקאסט ותכנים נוספים לצפייה ולהאזנה.</p>
                {renderGrid(extras, 'פרקים')}
              </section>
            )}
          </>
        )}
      </div>
    </section>
  );
}
