import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { VENUE_FIELDS, VENUE_KINDS, shuffle, type Venue } from './directory';
import DirectoryTabs from './DirectoryTabs';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import '../events/events.css';
import './directory.css';

export default function Venues() {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState<Venue[] | null>(null);
  const [error, setError] = useState(false);
  const kind = params.get('kind') ?? '';
  const city = params.get('city') ?? '';

  useEffect(() => {
    supabase.from('venues').select(VENUE_FIELDS).eq('status', 'approved').then(({ data, error }) => {
      if (error) setError(true);
      setRows(shuffle((data as Venue[]) ?? []));
    });
  }, []);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && next.get(key) !== value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const cities = useMemo(
    () => [...new Set((rows ?? []).map((r) => r.city).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, 'he')),
    [rows],
  );
  const results = (rows ?? []).filter((r) => (!kind || r.kind === kind) && (!city || r.city === city));

  return (
    <section className="container page">
      <div className="events-head">
        <div>
          <h1>מרחבים וריטריטים</h1>
          <p className="muted lead-small">מרחבי תרגול, מרכזי ריטריטים וקליניקות ברחבי הארץ.</p>
        </div>
        <Link to="/directory/venues/submit" className="btn btn-secondary">הוספת מרחב</Link>
      </div>
      <DirectoryTabs active="venues" />

      <div className="kind-tabs selects">
        <button type="button" className={!kind ? 'filter-chip on' : 'filter-chip'} aria-pressed={!kind} onClick={() => setParam('kind', '')}>הכול</button>
        {Object.entries(VENUE_KINDS).map(([s, l]) => (
          <button key={s} type="button" className={kind === s ? 'filter-chip on' : 'filter-chip'} aria-pressed={kind === s} onClick={() => setParam('kind', s)}>{l}</button>
        ))}
        <label htmlFor="city" className="visually-hidden">עיר</label>
        <select id="city" className="aud-select" value={city} onChange={(e) => setParam('city', e.target.value)}>
          <option value="">כל הערים</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div aria-live="polite">
        {error && <p role="alert" className="form-error">לא הצלחנו לטעון את האינדקס. נסו לרענן את הדף.</p>}
        {rows === null ? (
          <p className="muted">טוען...</p>
        ) : rows.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>האינדקס בהקמה. מנהלים מרחב תרגול או מרכז ריטריטים? <Link to="/directory/venues/submit">הוסיפו אותו</Link>.</p></div>
        ) : results.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>לא נמצאו מרחבים שמתאימים לסינון.</p></div>
        ) : (
          <ul className="practice-grid">
            {results.map((r) => (
              <li key={r.id}>
                <Link to={`/directory/venues/${r.id}`} className="card practice-card venue-card">
                  {r.photos[0] && <img src={r.photos[0]} alt="" className="venue-photo" loading="lazy" />}
                  <span className="practice-meta"><span>{VENUE_KINDS[r.kind]}</span><span>{r.city}</span></span>
                  <span className="practice-title">{r.name}</span>
                  {r.description && <span className="muted practice-intro">{r.description.slice(0, 140)}{r.description.length > 140 ? '...' : ''}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
