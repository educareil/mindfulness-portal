import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { labelOf, useCodes } from '../../lib/practices';
import { INSTRUCTOR_FIELDS, PROFILE_TYPES, initials, shuffle, type Instructor } from './directory';
import DirectoryTabs from './DirectoryTabs';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import '../events/events.css';
import './directory.css';

export default function Directory() {
  const codes = useCodes();
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState<Instructor[] | null>(null);
  const [error, setError] = useState(false);
  const type = params.get('type') ?? '';
  const audience = params.get('audience') ?? '';
  const city = params.get('city') ?? '';
  const online = params.get('online') === '1';
  const query = params.get('q') ?? '';

  useEffect(() => {
    supabase.from('instructors').select(INSTRUCTOR_FIELDS).eq('status', 'approved').then(({ data, error }) => {
      if (error) setError(true);
      setRows(shuffle((data as Instructor[]) ?? []));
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

  const results = useMemo(() => {
    const q = query.trim();
    return (rows ?? []).filter((r) => {
      if (type && r.profile_type !== type) return false;
      if (audience && !r.audiences.includes(audience) && !r.audiences.includes('all')) return false;
      if (city && r.city !== city) return false;
      if (online && !r.online) return false;
      if (q && !`${r.name} ${r.bio ?? ''} ${r.specialties.join(' ')} ${r.credentials ?? ''} ${r.training ?? ''}`.includes(q)) return false;
      return true;
    });
  }, [rows, type, audience, city, online, query]);

  return (
    <section className="container page">
      <div className="events-head">
        <div>
          <h1>אנשי מקצוע</h1>
          <p className="muted lead-small">מורים, מנחים, מטפלים ואנשי אקדמיה בתחום המיינדפולנס. כל פרופיל נבדק לפי קריטריונים שקופים.</p>
        </div>
        <Link to="/directory/join" className="btn btn-secondary">הצטרפות לאינדקס</Link>
      </div>
      <DirectoryTabs active="people" />

      <div className="search-box">
        <label htmlFor="q" className="visually-hidden">חיפוש</label>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input id="q" type="search" placeholder="חיפוש לפי שם, התמחות או הכשרה" value={query} onChange={(e) => setParam('q', e.target.value)} />
      </div>

      <div className="kind-tabs" role="group" aria-label="סוג פרופיל">
        <button type="button" className={!type ? 'filter-chip on' : 'filter-chip'} aria-pressed={!type} onClick={() => setParam('type', '')}>הכול</button>
        {Object.entries(PROFILE_TYPES).map(([slug, label]) => (
          <button key={slug} type="button" className={type === slug ? 'filter-chip on' : 'filter-chip'} aria-pressed={type === slug} onClick={() => setParam('type', slug)}>{label}</button>
        ))}
      </div>
      <div className="kind-tabs selects">
        <label htmlFor="aud" className="visually-hidden">קהל</label>
        <select id="aud" className="aud-select" value={audience} onChange={(e) => setParam('audience', e.target.value)}>
          <option value="">כל הקהלים</option>
          {codes?.audiences.filter((c) => c.slug !== 'all').map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
        <label htmlFor="city" className="visually-hidden">עיר</label>
        <select id="city" className="aud-select" value={city} onChange={(e) => setParam('city', e.target.value)}>
          <option value="">כל הערים</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="button" className={online ? 'filter-chip on' : 'filter-chip'} aria-pressed={online} onClick={() => setParam('online', online ? '' : '1')}>גם מקוון</button>
      </div>

      <div aria-live="polite">
        {error && <p role="alert" className="form-error">לא הצלחנו לטעון את האינדקס. נסו לרענן את הדף.</p>}
        {rows === null ? (
          <p className="muted">טוען...</p>
        ) : rows.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>האינדקס בהקמה. אנשי מקצוע בתחום מוזמנים <Link to="/directory/join">להצטרף</Link>.</p></div>
        ) : results.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>לא נמצאו אנשי מקצוע שמתאימים לסינון.</p></div>
        ) : (
          <>
            <p className="muted result-count"><bdi>{results.length}</bdi> אנשי מקצוע. סדר התצוגה אקראי.</p>
            <ul className="practice-grid">
              {results.map((r) => (
                <li key={r.id}>
                  <Link to={`/directory/${r.id}`} className="card person-card">
                    <span className="person-top">
                      {r.photo_url ? <img src={r.photo_url} alt="" className="avatar" loading="lazy" /> : <span className="avatar avatar-initials" aria-hidden="true">{initials(r.name)}</span>}
                      <span>
                        <span className="practice-title">{r.name}</span>
                        <span className="muted person-type">{PROFILE_TYPES[r.profile_type]}</span>
                      </span>
                    </span>
                    {r.specialties.length > 0 && <span className="muted practice-intro">{r.specialties.slice(0, 4).join(' · ')}</span>}
                    <span className="practice-tags">
                      {r.is_educare_affiliated && <span className="badge badge-educare">בוגר או צוות Educare</span>}
                      {r.city && <span className="badge">{r.city}</span>}
                      {r.online && <span className="badge">מקוון</span>}
                      {r.audiences.filter((a) => a !== 'all').slice(0, 2).map((a) => <span key={a} className="badge">{labelOf(codes?.audiences, a)}</span>)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
