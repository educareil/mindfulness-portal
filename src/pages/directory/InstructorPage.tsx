import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { SITE_NAME } from '../../app/siteMap';
import { labelOf, useCodes } from '../../lib/practices';
import { INSTRUCTOR_FIELDS, PROFILE_TYPES, initials, type Instructor } from './directory';
import { EVENT_KINDS, fmtDay, type EventRow } from '../events/events';
import ReportButton from './ReportButton';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import '../events/events.css';
import './directory.css';

export default function InstructorPage() {
  const { id } = useParams();
  const codes = useCodes();
  const [r, setR] = useState<Instructor | null | undefined>(undefined);
  const [events, setEvents] = useState<Pick<EventRow, 'id' | 'title' | 'kind' | 'starts_at'>[]>([]);

  useEffect(() => {
    setR(undefined);
    supabase.from('instructors').select(INSTRUCTOR_FIELDS).eq('id', id!).maybeSingle().then(({ data }) => {
      const row = (data as Instructor) ?? null;
      setR(row);
      if (row) document.title = `${row.name} | ${SITE_NAME}`;
    });
    supabase.from('events').select('id, title, kind, starts_at').eq('status', 'approved').eq('instructor_id', id!)
      .gte('starts_at', new Date().toISOString()).order('starts_at').limit(5)
      .then(({ data }) => setEvents((data as typeof events) ?? []));
  }, [id]);

  if (r === undefined) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (r === null) {
    return (
      <section className="container page">
        <h1>הפרופיל לא נמצא</h1>
        <Link to="/directory" className="btn btn-primary">לאינדקס אנשי המקצוע</Link>
      </section>
    );
  }

  return (
    <article className="container page practice-page">
      <p><Link to="/directory">אנשי מקצוע</Link></p>
      <div className="person-head">
        {r.photo_url ? <img src={r.photo_url} alt="" className="avatar avatar-lg" /> : <span className="avatar avatar-lg avatar-initials" aria-hidden="true">{initials(r.name)}</span>}
        <div>
          <h1>{r.name}</h1>
          <div className="practice-badges">
            <span className="badge">{PROFILE_TYPES[r.profile_type]}</span>
            {r.is_educare_affiliated && <span className="badge badge-educare">בוגר או צוות Educare</span>}
          </div>
        </div>
      </div>

      <dl className="card event-facts">
        {(r.city || r.online) && <div><dt>איפה</dt><dd>{[r.city, r.online ? 'גם מקוון' : null].filter(Boolean).join(', ')}</dd></div>}
        {r.audiences.length > 0 && <div><dt>קהלים</dt><dd>{r.audiences.map((a) => labelOf(codes?.audiences, a)).join(', ')}</dd></div>}
        {r.specialties.length > 0 && <div><dt>תחומים</dt><dd>{r.specialties.join(', ')}</dd></div>}
      </dl>

      <div className="practice-actions">
        {r.contact_email && <a href={`mailto:${r.contact_email}`} className="btn btn-primary">שליחת מייל</a>}
        {r.website_url && (
          <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            לאתר<span className="visually-hidden"> (נפתח בחלון חדש)</span>
          </a>
        )}
      </div>

      {r.bio && (
        <section className="article-body" aria-labelledby="bio-h">
          <h2 id="bio-h">על עצמי</h2>
          {r.bio.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </section>
      )}
      {(r.training || r.credentials) && (
        <section className="article-body" aria-labelledby="cr-h">
          <h2 id="cr-h">הכשרות</h2>
          {r.training && <p>{r.training}</p>}
          {r.credentials && <p>{r.credentials}</p>}
        </section>
      )}

      {events.length > 0 && (
        <section aria-labelledby="ev-h" className="similar">
          <h2 id="ev-h">פעילויות קרובות</h2>
          <ul>
            {events.map((e) => (
              <li key={e.id}>
                <Link to={`/events/${e.id}`} className="card similar-item">
                  <span>{e.title}</span>
                  <span className="muted">{EVENT_KINDS[e.kind]}, {fmtDay(e.starts_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="muted small-meta">הפרופיל אושר לפי <Link to="/directory/join">הקריטריונים של האינדקס</Link>. הפורטל אינו ממליץ על איש מקצוע מסוים, והבחירה באחריות הפונה.</p>
      <ReportButton itemType="instructor" itemId={r.id} />
    </article>
  );
}
