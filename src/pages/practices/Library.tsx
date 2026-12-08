import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { formatDuration, labelOf, PRACTICE_FIELDS, useCodes, type Practice } from '../../lib/practices';
import './practices.css';

const DURATIONS = [
  { slug: 'd5', label: 'עד 5 דקות', test: (s: number) => s <= 300 },
  { slug: 'd10', label: 'עד 10 דקות', test: (s: number) => s <= 600 },
  { slug: 'd20', label: 'עד 20 דקות', test: (s: number) => s <= 1200 },
  { slug: 'd20plus', label: 'יותר מ-20 דקות', test: (s: number) => s > 1200 },
];

type Group = 'need' | 'category' | 'audience' | 'age' | 'duration';

export default function Library() {
  const codes = useCodes();
  const [params, setParams] = useSearchParams();
  const [practices, setPractices] = useState<Practice[] | null>(null);
  const [error, setError] = useState(false);
  const query = params.get('q') ?? '';

  useEffect(() => {
    supabase
      .from('practices')
      .select(PRACTICE_FIELDS)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(true);
        setPractices((data as Practice[]) ?? []);
      });
  }, []);

  // הסינון נשמר בכתובת, כדי שאפשר לשתף קישור לתוצאות
  const selected = (g: Group) => params.getAll(g);
  const toggle = (g: Group, slug: string) => {
    const next = new URLSearchParams(params);
    const cur = next.getAll(g);
    next.delete(g);
    (cur.includes(slug) ? cur.filter((x) => x !== slug) : [...cur, slug]).forEach((v) => next.append(g, v));
    setParams(next, { replace: true });
  };
  const setQuery = (q: string) => {
    const next = new URLSearchParams(params);
    if (q) next.set('q', q);
    else next.delete('q');
    setParams(next, { replace: true });
  };
  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  // קישורים מדף הבית (?audience=parents) נקלטים כסינון קהל רגיל
  const groupAudience = selected('audience');

  const results = useMemo(() => {
    if (!practices) return [];
    const need = selected('need');
    const cat = selected('category');
    const aud = groupAudience;
    const age = selected('age');
    const dur = selected('duration');
    const q = query.trim();
    return practices.filter((p) => {
      if (need.length && !need.some((n) => p.needs.includes(n))) return false;
      if (cat.length && !cat.includes(p.category ?? '')) return false;
      if (aud.length && !aud.some((a) => p.audiences.includes(a) || p.audiences.includes('all'))) return false;
      if (age.length && !age.some((a) => p.age_ranges.includes(a))) return false;
      if (dur.length && !dur.some((d) => DURATIONS.find((x) => x.slug === d)?.test(p.duration_sec ?? 0))) return false;
      if (q && !`${p.title} ${p.intro ?? ''} ${p.body ?? ''} ${p.guide_name ?? ''}`.includes(q)) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practices, params]);

  const filterCount = ['need', 'category', 'audience', 'age', 'duration'].reduce((n, g) => n + params.getAll(g).length, 0);

  const groups: { key: Group; title: string; options: { slug: string; label: string }[] }[] = [
    { key: 'need', title: 'מה אני צריך עכשיו', options: codes?.needs ?? [] },
    { key: 'category', title: 'סוג תרגול', options: codes?.practice_categories ?? [] },
    { key: 'audience', title: 'למי', options: codes?.audiences ?? [] },
    { key: 'age', title: 'גיל', options: codes?.age_ranges ?? [] },
    { key: 'duration', title: 'משך', options: DURATIONS },
  ];

  return (
    <section className="container page">
      <h1>ספריית התרגולים</h1>
      <p className="muted lead-small">תרגולים מונחים בשמע ובטקסט. סננו לפי מה שאתם צריכים עכשיו.</p>

      <div className="search-box">
        <label htmlFor="q" className="visually-hidden">חיפוש תרגול</label>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input id="q" type="search" placeholder="חיפוש לפי שם, נושא או מנחה" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="library">
        <aside className="filters" aria-label="סינון">
          {groups.map((g) => (
            <fieldset key={g.key}>
              <legend>{g.title}</legend>
              <div className="chips">
                {g.options.map((o) => {
                  const on = selected(g.key).includes(o.slug);
                  return (
                    <button
                      key={o.slug}
                      type="button"
                      className={on ? 'filter-chip on' : 'filter-chip'}
                      aria-pressed={on}
                      onClick={() => toggle(g.key, o.slug)}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          {filterCount > 0 && <button type="button" className="btn btn-secondary btn-sm" onClick={clearAll}>ניקוי הסינון</button>}
        </aside>

        <div className="results" aria-live="polite">
          {error && <p role="alert" className="form-error">לא הצלחנו לטעון את התרגולים. נסו לרענן את הדף.</p>}
          {practices === null ? (
            <p className="muted">טוען תרגולים...</p>
          ) : practices.length === 0 ? (
            <div className="card"><p style={{ margin: 0 }}>ספריית התרגולים בבנייה. התרגולים הראשונים יעלו בקרוב.</p></div>
          ) : (
            <>
              <p className="muted result-count"><bdi>{results.length}</bdi> תרגולים</p>
              {results.length === 0 ? (
                <div className="card"><p style={{ margin: 0 }}>לא נמצאו תרגולים שמתאימים לסינון. נסו להסיר חלק מהבחירות.</p></div>
              ) : (
                <ul className="practice-grid">
                  {results.map((p) => (
                    <li key={p.id}>
                      <Link to={`/practices/${p.id}`} className="card practice-card">
                        <span className="practice-meta">
                          <span>{labelOf(codes?.practice_categories, p.category)}</span>
                          <span>{formatDuration(p.duration_sec)}</span>
                        </span>
                        <span className="practice-title">{p.title}</span>
                        {p.intro && <span className="muted practice-intro">{p.intro}</span>}
                        <span className="practice-tags">
                          {p.is_premium && <span className="badge">למנויים</span>}
                          {p.is_sample && <span className="badge">תוכן לדוגמה</span>}
                          {p.audio_path && <span className="badge">שמע</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
