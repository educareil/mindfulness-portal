import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { labelOf, useCodes } from '../../lib/practices';
import { ARTICLE_FIELDS, KINDS, type Article } from './articles';
import '../practices/practices.css';
import './knowledge.css';

export default function Knowledge() {
  const codes = useCodes();
  const [params, setParams] = useSearchParams();
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [error, setError] = useState(false);
  const query = params.get('q') ?? '';
  const kind = params.get('kind') ?? '';
  const audience = params.get('audience') ?? '';

  useEffect(() => {
    supabase
      .from('articles')
      .select(ARTICLE_FIELDS)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(true);
        // סדר כרונולוגי לפי שנת הפרסום של המחקר, מהחדש לישן. פריטים בלי שנה בסוף.
        const sorted = ((data as Article[]) ?? []).slice().sort((x, y) => (y.source_year ?? -1) - (x.source_year ?? -1));
        setArticles(sorted);
      });
  }, []);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && next.get(key) !== value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    if (!articles) return [];
    const q = query.trim();
    return articles.filter((a) => {
      if (kind && a.kind !== kind) return false;
      if (audience && !a.audiences.includes(audience) && !a.audiences.includes('all')) return false;
      if (q && !`${a.title} ${a.summary ?? ''} ${a.body ?? ''} ${a.author_name ?? ''} ${a.source_name ?? ''}`.includes(q)) return false;
      return true;
    });
  }, [articles, query, kind, audience]);

  return (
    <section className="container page">
      <h1>ידע ומחקר</h1>
      <p className="muted lead-small">מאמרים, חומר אקדמי וסיכומי מחקר על מיינדפולנס. בכל סיכום מחקר מופיע קישור למקור.</p>

      <div className="search-box">
        <label htmlFor="q" className="visually-hidden">חיפוש במאמרים</label>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input id="q" type="search" placeholder="חיפוש לפי נושא, כותב או מקור" value={query} onChange={(e) => setParam('q', e.target.value)} />
      </div>

      <div className="kind-tabs" role="group" aria-label="סוג תוכן">
        <button type="button" className={!kind ? 'filter-chip on' : 'filter-chip'} aria-pressed={!kind} onClick={() => setParam('kind', '')}>הכול</button>
        {Object.entries(KINDS).map(([slug, label]) => (
          <button key={slug} type="button" className={kind === slug ? 'filter-chip on' : 'filter-chip'} aria-pressed={kind === slug} onClick={() => setParam('kind', slug)}>
            {label}
          </button>
        ))}
        <label htmlFor="aud" className="visually-hidden">קהל</label>
        <select id="aud" className="aud-select" value={audience} onChange={(e) => setParam('audience', e.target.value)}>
          <option value="">כל הקהלים</option>
          {codes?.audiences.filter((c) => c.slug !== 'all').map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
      </div>

      <div aria-live="polite">
        {error && <p role="alert" className="form-error">לא הצלחנו לטעון את המאמרים. נסו לרענן את הדף.</p>}
        {articles === null ? (
          <p className="muted">טוען...</p>
        ) : articles.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>מדור הידע והמחקר בבנייה. המאמרים הראשונים יעלו בקרוב.</p></div>
        ) : results.length === 0 ? (
          <div className="card"><p style={{ margin: 0 }}>לא נמצאו מאמרים שמתאימים לחיפוש.</p></div>
        ) : (
          <>
            <p className="muted result-count"><bdi>{results.length}</bdi> פריטים</p>
            <ul className="article-list">
              {results.map((a) => (
                <li key={a.id}>
                  <Link to={`/knowledge/${a.id}`} className="card article-card">
                    <span className="practice-meta">
                      <span>{KINDS[a.kind]}</span>
                      {a.source_year && <span>{a.source_year}</span>}
                    </span>
                    <span className="practice-title">{a.title}</span>
                    {a.summary && <span className="muted practice-intro">{a.summary}</span>}
                    <span className="muted article-by">
                      {[a.author_name, a.source_name].filter(Boolean).map((t, i) => <bdi key={i}>{i > 0 ? ' · ' : ''}{t}</bdi>)}
                    </span>
                    {a.audiences.length > 0 && (
                      <span className="practice-tags">
                        {a.audiences.slice(0, 3).map((s) => <span key={s} className="badge">{labelOf(codes?.audiences, s)}</span>)}
                        {a.is_sample && <span className="badge">תוכן לדוגמה</span>}
                      </span>
                    )}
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
