import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { SITE_NAME } from '../../app/siteMap';
import { labelOf, useCodes } from '../../lib/practices';
import { ARTICLE_FIELDS, KINDS, type Article } from './articles';
import '../practices/practices.css';
import './knowledge.css';

// גוף המאמר: פסקאות מופרדות בשורה ריקה, שורה שמתחילה ב-"## " היא כותרת, שורות שמתחילות ב-"- " הן רשימה
function renderBody(body: string): ReactNode[] {
  return body.split(/\n{2,}/).map((block, i) => {
    const t = block.trim();
    if (t.startsWith('## ')) return <h2 key={i}>{t.slice(3)}</h2>;
    const lines = t.split('\n');
    if (lines.every((l) => l.trim().startsWith('- '))) {
      return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>;
    }
    return <p key={i}>{t}</p>;
  });
}

export default function ArticlePage() {
  const { id } = useParams();
  const { session } = useAuth();
  const codes = useCodes();
  const [a, setA] = useState<Article | null | undefined>(undefined);
  const [related, setRelated] = useState<Article[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setA(undefined);
    supabase.from('articles').select(ARTICLE_FIELDS).eq('id', id!).maybeSingle().then(({ data }) => {
      const art = (data as Article) ?? null;
      setA(art);
      if (art) {
        document.title = `${art.title} | ${SITE_NAME}`;
        supabase.from('articles').select(ARTICLE_FIELDS).eq('status', 'published').eq('kind', art.kind).neq('id', art.id).limit(3)
          .then(({ data: rows }) => setRelated((rows as Article[]) ?? []));
      }
    });
  }, [id]);

  useEffect(() => {
    if (!session || !id) return;
    supabase.from('saved_items').select('item_id').eq('item_type', 'article').eq('item_id', id).maybeSingle()
      .then(({ data }) => setSaved(Boolean(data)));
  }, [session, id]);

  const toggleSave = async () => {
    if (!session || !id) return;
    if (saved) {
      await supabase.from('saved_items').delete().eq('item_type', 'article').eq('item_id', id).eq('user_id', session.user.id);
      setSaved(false);
    } else {
      await supabase.from('saved_items').insert({ user_id: session.user.id, item_type: 'article', item_id: id });
      setSaved(true);
    }
  };

  if (a === undefined) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (a === null) {
    return (
      <section className="container page">
        <h1>המאמר לא נמצא</h1>
        <Link to="/knowledge" className="btn btn-primary">לידע ומחקר</Link>
      </section>
    );
  }

  const hasSource = a.source_name || a.source_url;

  return (
    <article className="container page practice-page">
      <p><Link to="/knowledge">ידע ומחקר</Link></p>
      <div className="practice-badges">
        <span className="badge">{KINDS[a.kind]}</span>
        {a.is_sample && <span className="badge">תוכן לדוגמה</span>}
      </div>
      <h1>{a.title}</h1>
      {a.author_name && <p className="muted">מאת: <bdi>{a.author_name}</bdi></p>}
      {a.summary && <p className="lead-small">{a.summary}</p>}

      <div className="practice-actions">
        {session ? (
          <button type="button" className="btn btn-secondary btn-sm" aria-pressed={saved} onClick={toggleSave}>
            {saved ? 'נשמר באזור האישי' : 'שמירה לאזור האישי'}
          </button>
        ) : (
          <Link to="/login" className="btn btn-secondary btn-sm">כניסה כדי לשמור</Link>
        )}
      </div>

      {a.body && <div className="article-body">{renderBody(a.body)}</div>}

      {hasSource && (
        <aside className="card source-box" aria-labelledby="src-h">
          <h2 id="src-h">מקור</h2>
          <p style={{ margin: 0 }}>
            <bdi>{a.source_name}</bdi>
            {a.source_year && <> ({a.source_year})</>}
            {a.source_url && (
              <>
                {a.source_name ? '. ' : ''}
                <a href={a.source_url} target="_blank" rel="noopener noreferrer">לקריאת המקור<span className="visually-hidden"> (נפתח בחלון חדש)</span></a>
              </>
            )}
          </p>
        </aside>
      )}

      {a.audiences.length > 0 && (
        <p className="muted small-meta">קהל: {a.audiences.map((s) => labelOf(codes?.audiences, s)).join(', ')}.</p>
      )}

      {related.length > 0 && (
        <section aria-labelledby="rel-h" className="similar">
          <h2 id="rel-h">פריטים נוספים מאותו סוג</h2>
          <ul>
            {related.map((r) => (
              <li key={r.id}>
                <Link to={`/knowledge/${r.id}`} className="card similar-item">
                  <span>{r.title}</span>
                  {r.source_year && <span className="muted">{r.source_year}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
