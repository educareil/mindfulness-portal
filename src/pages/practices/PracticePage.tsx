import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { SITE_NAME } from '../../app/siteMap';
import { audioUrl, formatDuration, labelOf, LEVELS, PRACTICE_FIELDS, useCodes, type Practice } from '../../lib/practices';
import './practices.css';

export default function PracticePage() {
  const { id } = useParams();
  const { session } = useAuth();
  const codes = useCodes();
  const [p, setP] = useState<Practice | null | undefined>(undefined);
  const [src, setSrc] = useState<string | null>(null);
  const [similar, setSimilar] = useState<Practice[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setP(undefined);
    supabase.from('practices').select(PRACTICE_FIELDS).eq('id', id!).maybeSingle().then(({ data }) => {
      const practice = (data as Practice) ?? null;
      setP(practice);
      if (practice) {
        document.title = `${practice.title} | ${SITE_NAME}`;
        audioUrl(practice.audio_path).then(setSrc);
        let q = supabase.from('practices').select(PRACTICE_FIELDS).eq('status', 'published').neq('id', practice.id).limit(3);
        if (practice.category) q = q.eq('category', practice.category);
        q.then(({ data: rows }) => setSimilar((rows as Practice[]) ?? []));
      }
    });
  }, [id]);

  useEffect(() => {
    if (!session || !id) return;
    supabase.from('saved_items').select('item_id').eq('item_type', 'practice').eq('item_id', id).maybeSingle()
      .then(({ data }) => setSaved(Boolean(data)));
  }, [session, id]);

  const toggleSave = async () => {
    if (!session || !id) return;
    if (saved) {
      await supabase.from('saved_items').delete().eq('item_type', 'practice').eq('item_id', id).eq('user_id', session.user.id);
      setSaved(false);
    } else {
      await supabase.from('saved_items').insert({ user_id: session.user.id, item_type: 'practice', item_id: id });
      setSaved(true);
    }
  };

  if (p === undefined) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (p === null) {
    return (
      <section className="container page">
        <h1>התרגול לא נמצא</h1>
        <Link to="/practices" className="btn btn-primary">לספריית התרגולים</Link>
      </section>
    );
  }

  const premiumLocked = p.is_premium && p.audio_path && !src;

  return (
    <article className="container page practice-page">
      <p><Link to="/practices">ספריית התרגולים</Link></p>

      <div className="practice-badges">
        {p.category && <span className="badge">{labelOf(codes?.practice_categories, p.category)}</span>}
        {p.duration_sec && <span className="badge">{formatDuration(p.duration_sec)}</span>}
        {p.level && <span className="badge">{LEVELS[p.level]}</span>}
        {p.is_sample && <span className="badge">תוכן לדוגמה</span>}
      </div>
      <h1>{p.title}</h1>
      {p.guide_name && <p className="muted">הנחיה: {p.guide_name}</p>}
      {p.intro && <p className="lead-small">{p.intro}</p>}

      {p.audio_path && (
        <div className="player card">
          {src ? (
            <audio controls preload="none" src={src} style={{ width: '100%' }}>
              הדפדפן שלכם לא תומך בהשמעת שמע.
            </audio>
          ) : premiumLocked ? (
            <p style={{ margin: 0 }}>ההקלטה של התרגול הזה זמינה למנויים.</p>
          ) : (
            <p className="muted" style={{ margin: 0 }}>טוען הקלטה...</p>
          )}
        </div>
      )}

      <div className="practice-actions">
        {session ? (
          <button type="button" className="btn btn-secondary btn-sm" aria-pressed={saved} onClick={toggleSave}>
            {saved ? 'נשמר באזור האישי' : 'שמירה לאזור האישי'}
          </button>
        ) : (
          <Link to="/login" className="btn btn-secondary btn-sm">כניסה כדי לשמור</Link>
        )}
      </div>

      {p.body && (
        <section className="card practice-text" aria-labelledby="text-h">
          <h2 id="text-h">הטקסט המלא</h2>
          {p.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
        </section>
      )}

      {(p.audiences.length > 0 || p.needs.length > 0) && (
        <p className="muted small-meta">
          {p.needs.length > 0 && <>מתאים ל: {p.needs.map((n) => labelOf(codes?.needs, n)).join(', ')}. </>}
          {p.audiences.length > 0 && <>קהל: {p.audiences.map((a) => labelOf(codes?.audiences, a)).join(', ')}.</>}
        </p>
      )}

      {similar.length > 0 && (
        <section aria-labelledby="sim-h" className="similar">
          <h2 id="sim-h">תרגולים דומים</h2>
          <ul>
            {similar.map((s) => (
              <li key={s.id}>
                <Link to={`/practices/${s.id}`} className="card similar-item">
                  <span>{s.title}</span>
                  <span className="muted">{formatDuration(s.duration_sec)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
