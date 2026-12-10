import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { SITE_NAME } from '../../app/siteMap';
import { labelOf, useCodes } from '../../lib/practices';
import { EVENT_FIELDS, EVENT_KINDS, eventCity, eventHost, fmtRange, googleCalendarUrl, type EventRow } from './events';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import './events.css';
import '../directory/directory.css';
import ReportButton from '../directory/ReportButton';

export default function EventPage() {
  const { id } = useParams();
  const codes = useCodes();
  const [e, setE] = useState<EventRow | null | undefined>(undefined);

  useEffect(() => {
    setE(undefined);
    supabase.from('events').select(EVENT_FIELDS).eq('id', id!).maybeSingle().then(({ data }) => {
      const ev = (data as unknown as EventRow) ?? null;
      setE(ev);
      if (ev) document.title = `${ev.title} | ${SITE_NAME}`;
    });
  }, [id]);

  if (e === undefined) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (e === null) {
    return (
      <section className="container page">
        <h1>הפעילות לא נמצאה</h1>
        <Link to="/events" className="btn btn-primary">ללוח הפעילות</Link>
      </section>
    );
  }

  const past = new Date(e.ends_at ?? e.starts_at) < new Date();
  const where = e.is_online
    ? 'מקוון'
    : [e.venues?.name, e.venues?.address, eventCity(e)].filter(Boolean).join(', ') || 'יפורסם בהמשך';

  return (
    <article className="container page practice-page">
      <p><Link to="/events">לוח פעילות</Link></p>
      <div className="practice-badges">
        <span className="badge">{EVENT_KINDS[e.kind]}</span>
        {e.method && <span className="badge"><bdi>{e.method}</bdi></span>}
        {e.is_educare && <span className="badge badge-educare">פעילות של Educare</span>}
        {past && <span className="badge">הפעילות הסתיימה</span>}
      </div>
      <h1>{e.title}</h1>

      <dl className="card event-facts">
        <div><dt>מתי</dt><dd>{fmtRange(e)}</dd></div>
        <div><dt>איפה</dt><dd><bdi>{where}</bdi></dd></div>
        {e.schedule_text && <div><dt>מועד המפגשים</dt><dd><bdi>{e.schedule_text}</bdi></dd></div>}
        {eventHost(e) && (
          <div><dt>הנחיה</dt><dd>{e.instructors ? <Link to={`/directory/${e.instructors.id}`}><bdi>{e.instructors.name}</bdi></Link> : <bdi>{eventHost(e)}</bdi>}</dd></div>
        )}
        {e.organizer_name && <div><dt>מארגנים</dt><dd><bdi>{e.organizer_name}</bdi></dd></div>}
        {e.price_text && <div><dt>מחיר</dt><dd><bdi>{e.price_text}</bdi></dd></div>}
        {e.audiences.length > 0 && <div><dt>קהל</dt><dd>{e.audiences.map((s) => labelOf(codes?.audiences, s)).join(', ')}</dd></div>}
      </dl>

      {!past && (
        <div className="practice-actions">
          {e.registration_url && (
            <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              להרשמה<span className="visually-hidden"> (נפתח בחלון חדש)</span>
            </a>
          )}
          <a href={googleCalendarUrl(e, window.location.href)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            הוספה ליומן<span className="visually-hidden"> (נפתח בחלון חדש)</span>
          </a>
        </div>
      )}

      {e.description && (
        <div className="article-body">
          {e.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}

      {!e.is_educare && (
        <p className="muted small-meta">
          {e.source_name
            ? <>הפרטים נאספו ממקור ציבורי (<bdi>{e.source_name}</bdi>) ועשויים להשתנות. לפני שנרשמים, כדאי לבדוק מול המארגנים. מארגנים הפעילות ורוצים לתקן או להסיר אותה? אפשר לכתוב לנו דרך כפתור הדיווח.</>
            : 'הפעילות מתפרסמת בלוח באחריות המארגנים. פרטים והרשמה מול המארגנים.'}
        </p>
      )}
      <ReportButton itemType="event" itemId={e.id} />
    </article>
  );
}
