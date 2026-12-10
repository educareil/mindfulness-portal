import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useCodes } from '../../lib/practices';
import { EVENT_FIELDS, EVENT_KINDS, eventCity, eventHost, eventPlace, fmtDay, fmtMonth, fmtTime, type EventRow } from './events';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import './events.css';

export default function Events() {
  const codes = useCodes();
  const [params, setParams] = useSearchParams();
  const [events, setEvents] = useState<EventRow[] | null>(null);
  const [error, setError] = useState(false);
  const kind = params.get('kind') ?? '';
  const format = params.get('format') ?? '';
  const city = params.get('city') ?? '';
  const audience = params.get('audience') ?? '';

  useEffect(() => {
    // אירועים שעוד לא הסתיימו: מתחילים היום או אחר כך, או שעדיין נמשכים
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const iso = today.toISOString();
    supabase
      .from('events')
      .select(EVENT_FIELDS)
      .eq('status', 'approved')
      .or(`starts_at.gte.${iso},ends_at.gte.${iso}`)
      .order('starts_at')
      .then(({ data, error }) => {
        if (error) setError(true);
        setEvents((data as unknown as EventRow[]) ?? []);
      });
  }, []);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && next.get(key) !== value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const cities = useMemo(
    () => [...new Set((events ?? []).filter((e) => !e.is_online).map(eventCity).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, 'he')),
    [events],
  );

  const results = useMemo(
    () =>
      (events ?? []).filter((e) => {
        if (kind && e.kind !== kind) return false;
        if (format === 'online' && !e.is_online) return false;
        if (format === 'onsite' && e.is_online) return false;
        if (city && eventCity(e) !== city) return false;
        if (audience && !e.audiences.includes(audience) && !e.audiences.includes('all')) return false;
        return true;
      }),
    [events, kind, format, city, audience],
  );

  // קיבוץ לפי חודש
  const groups = useMemo(() => {
    const out: { month: string; items: EventRow[] }[] = [];
    for (const e of results) {
      const m = fmtMonth(e.starts_at);
      if (out.at(-1)?.month !== m) out.push({ month: m, items: [] });
      out.at(-1)!.items.push(e);
    }
    return out;
  }, [results]);

  return (
    <section className="container page">
      <div className="events-head">
        <div>
          <h1>לוח פעילות</h1>
          <p className="muted lead-small">קורסים, סדנאות, הכשרות, ריטריטים וכנסים בתחום המיינדפולנס.</p>
        </div>
        <Link to="/events/submit" className="btn btn-secondary">פרסום פעילות</Link>
      </div>

      <div className="kind-tabs" role="group" aria-label="סוג פעילות">
        <button type="button" className={!kind ? 'filter-chip on' : 'filter-chip'} aria-pressed={!kind} onClick={() => setParam('kind', '')}>הכול</button>
        {Object.entries(EVENT_KINDS).map(([slug, label]) => (
          <button key={slug} type="button" className={kind === slug ? 'filter-chip on' : 'filter-chip'} aria-pressed={kind === slug} onClick={() => setParam('kind', slug)}>
            {label}
          </button>
        ))}
      </div>
      <div className="kind-tabs selects">
        <label htmlFor="fmt" className="visually-hidden">פורמט</label>
        <select id="fmt" className="aud-select" value={format} onChange={(e) => setParam('format', e.target.value)}>
          <option value="">מקוון ופרונטלי</option>
          <option value="online">מקוון בלבד</option>
          <option value="onsite">פרונטלי בלבד</option>
        </select>
        <label htmlFor="city" className="visually-hidden">עיר</label>
        <select id="city" className="aud-select" value={city} onChange={(e) => setParam('city', e.target.value)}>
          <option value="">כל הערים</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label htmlFor="aud" className="visually-hidden">קהל</label>
        <select id="aud" className="aud-select" value={audience} onChange={(e) => setParam('audience', e.target.value)}>
          <option value="">כל הקהלים</option>
          {codes?.audiences.filter((c) => c.slug !== 'all').map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
      </div>

      <div aria-live="polite">
        {error && <p role="alert" className="form-error">לא הצלחנו לטעון את הלוח. נסו לרענן את הדף.</p>}
        {events === null ? (
          <p className="muted">טוען...</p>
        ) : events.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>אין כרגע פעילויות קרובות בלוח. מארגנים פעילות? <Link to="/events/submit">פרסמו אותה כאן</Link>.</p></div>
        ) : results.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>לא נמצאו פעילויות שמתאימות לסינון.</p></div>
        ) : (
          groups.map((g) => (
            <section key={g.month} className="month-group" aria-label={g.month}>
              <h2 className="month-title">{g.month}</h2>
              <ul className="event-list">
                {g.items.map((e) => (
                  <li key={e.id}>
                    <Link to={`/events/${e.id}`} className="card event-card">
                      <span className="event-date" aria-hidden="true">
                        <span className="event-day">{new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric' }).format(new Date(e.starts_at))}</span>
                        <span className="event-mon">{new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', month: 'short' }).format(new Date(e.starts_at))}</span>
                      </span>
                      <span className="event-main">
                        <span className="practice-meta">
                          <span>{EVENT_KINDS[e.kind]}</span>
                          <span>{eventPlace(e)}</span>
                        </span>
                        <span className="practice-title">{e.title}</span>
                        <span className="muted event-when">{e.time_known ? `${fmtDay(e.starts_at)}, ${fmtTime(e.starts_at)}` : fmtDay(e.starts_at)}{e.ends_at && !e.time_known && e.ends_at.slice(0, 10) !== e.starts_at.slice(0, 10) ? ` עד ${fmtDay(e.ends_at)}` : ''}</span>
                        <span className="practice-tags">
                          {e.is_educare && <span className="badge badge-educare">Educare</span>}
                          {e.method && <span className="badge"><bdi>{e.method}</bdi></span>}
                          {(eventHost(e) || e.organizer_name) && <span className="badge"><bdi>{eventHost(e) ?? e.organizer_name}</bdi></span>}
                          {e.price_text && <span className="badge"><bdi>{e.price_text}</bdi></span>}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </section>
  );
}
