import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { SITE_NAME } from '../../app/siteMap';
import { VENUE_FIELDS, VENUE_KINDS, type Venue } from './directory';
import { EVENT_KINDS, fmtDay, type EventRow } from '../events/events';
import ReportButton from './ReportButton';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import '../events/events.css';
import './directory.css';

export default function VenuePage() {
  const { id } = useParams();
  const [r, setR] = useState<Venue | null | undefined>(undefined);
  const [events, setEvents] = useState<Pick<EventRow, 'id' | 'title' | 'kind' | 'starts_at'>[]>([]);

  useEffect(() => {
    setR(undefined);
    supabase.from('venues').select(VENUE_FIELDS).eq('id', id!).maybeSingle().then(({ data }) => {
      const row = (data as Venue) ?? null;
      setR(row);
      if (row) document.title = `${row.name} | ${SITE_NAME}`;
    });
    supabase.from('events').select('id, title, kind, starts_at').eq('status', 'approved').eq('venue_id', id!)
      .gte('starts_at', new Date().toISOString()).order('starts_at').limit(5)
      .then(({ data }) => setEvents((data as typeof events) ?? []));
  }, [id]);

  if (r === undefined) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (r === null) {
    return (
      <section className="container page">
        <h1>המרחב לא נמצא</h1>
        <Link to="/directory/venues" className="btn btn-primary">לאינדקס המרחבים</Link>
      </section>
    );
  }

  const where = [r.address, r.city].filter(Boolean).join(', ');

  return (
    <article className="container page practice-page">
      <p><Link to="/directory/venues">מרחבים וריטריטים</Link></p>
      <div className="practice-badges"><span className="badge">{VENUE_KINDS[r.kind]}</span></div>
      <h1>{r.name}</h1>

      {r.photos.length > 0 && (
        <div className="venue-gallery">
          {r.photos.slice(0, 4).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
        </div>
      )}

      <dl className="card event-facts">
        {where && <div><dt>כתובת</dt><dd><bdi>{where}</bdi></dd></div>}
        {r.contact && <div><dt>קשר</dt><dd><bdi>{r.contact}</bdi></dd></div>}
      </dl>

      <div className="practice-actions">
        {where && (
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name} ${where}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            במפה<span className="visually-hidden"> (נפתח בחלון חדש)</span>
          </a>
        )}
        {r.website_url && (
          <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            לאתר<span className="visually-hidden"> (נפתח בחלון חדש)</span>
          </a>
        )}
      </div>

      {r.description && <div className="article-body">{r.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>}

      {events.length > 0 && (
        <section aria-labelledby="ev-h" className="similar">
          <h2 id="ev-h">פעילויות קרובות במקום</h2>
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
      <ReportButton itemType="venue" itemId={r.id} />
    </article>
  );
}
