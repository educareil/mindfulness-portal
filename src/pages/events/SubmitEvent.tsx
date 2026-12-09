import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useCodes } from '../../lib/practices';
import { EVENT_KINDS } from './events';
import '../forms.css';
import './events.css';

const empty = {
  title: '', kind: 'workshop', description: '', starts_at: '', ends_at: '',
  is_online: false, city: '', price_text: '', registration_url: '', submitter_contact: '',
  audiences: [] as string[],
};

export default function SubmitEvent() {
  const { session, profile } = useAuth();
  const codes = useCodes();
  const [v, setV] = useState(empty);
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const set = <K extends keyof typeof empty>(k: K, val: (typeof empty)[K]) => setV((o) => ({ ...o, [k]: val }));

  if (!session) {
    return (
      <section className="container page narrow">
        <h1>פרסום פעילות בלוח</h1>
        <p>כדי לפרסם פעילות צריך להיכנס לאתר. ההרשמה חינמית.</p>
        <Link to="/login" className="btn btn-primary">כניסה</Link>
      </section>
    );
  }
  if (profile?.is_blocked) {
    return <section className="container page narrow"><h1>פרסום פעילות בלוח</h1><p>החשבון שלך לא יכול לפרסם כרגע. לשאלות: <Link to="/contact">צור קשר</Link>.</p></section>;
  }
  if (state === 'done') {
    return (
      <section className="container page narrow">
        <h1>תודה, הפעילות התקבלה</h1>
        <p>הצוות שלנו יבדוק אותה, ואחרי האישור היא תופיע בלוח. בדרך כלל זה לוקח עד כמה ימי עבודה.</p>
        <div className="practice-actions">
          <Link to="/events" className="btn btn-primary">ללוח הפעילות</Link>
          <button type="button" className="btn btn-secondary" onClick={() => { setV(empty); setState('idle'); }}>פרסום פעילות נוספת</button>
        </div>
      </section>
    );
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setState('saving');
    const { error } = await supabase.from('events').insert({
      submitted_by: session.user.id,
      status: 'pending',
      is_educare: false,
      title: v.title.trim(),
      kind: v.kind,
      description: v.description.trim() || null,
      starts_at: new Date(v.starts_at).toISOString(),
      ends_at: v.ends_at ? new Date(v.ends_at).toISOString() : null,
      is_online: v.is_online,
      city: v.is_online ? null : v.city.trim() || null,
      price_text: v.price_text.trim() || null,
      registration_url: v.registration_url.trim() || null,
      submitter_contact: v.submitter_contact.trim() || null,
      audiences: v.audiences,
    });
    if (error) {
      console.error(error.message);
      setState('error');
    } else setState('done');
  };

  return (
    <section className="container page narrow">
      <h1>פרסום פעילות בלוח</h1>
      <p className="muted">הלוח פתוח לכל מי שמארגן פעילות בתחום המיינדפולנס. כל פעילות נבדקת לפני הפרסום.</p>

      {state === 'error' && <p role="alert" className="form-error banner">אופס, השליחה נכשלה. בדקו שכל שדות החובה מולאו ונסו שוב.</p>}

      <form onSubmit={submit} className="stack-form">
        <div className="field"><label htmlFor="t">שם הפעילות *</label><input id="t" required value={v.title} onChange={(e) => set('title', e.target.value)} /></div>
        <div className="field"><label htmlFor="k">סוג *</label>
          <select id="k" value={v.kind} onChange={(e) => set('kind', e.target.value)}>
            {Object.entries(EVENT_KINDS).map(([s, l]) => <option key={s} value={s}>{l}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="s">מתחיל *</label><input id="s" type="datetime-local" required value={v.starts_at} onChange={(e) => set('starts_at', e.target.value)} /></div>
        <div className="field"><label htmlFor="e">מסתיים</label><input id="e" type="datetime-local" min={v.starts_at || undefined} value={v.ends_at} onChange={(e) => set('ends_at', e.target.value)} /></div>
        <div className="field field-check"><input id="o" type="checkbox" checked={v.is_online} onChange={(e) => set('is_online', e.target.checked)} /><label htmlFor="o">פעילות מקוונת</label></div>
        {!v.is_online && <div className="field"><label htmlFor="c">עיר</label><input id="c" value={v.city} onChange={(e) => set('city', e.target.value)} /></div>}
        <div className="field"><label htmlFor="d">תיאור</label><textarea id="d" rows={6} value={v.description} onChange={(e) => set('description', e.target.value)} /></div>
        <fieldset className="field">
          <legend>למי הפעילות מתאימה</legend>
          <div className="chips">
            {codes?.audiences.map((c) => {
              const on = v.audiences.includes(c.slug);
              return (
                <button key={c.slug} type="button" className={on ? 'filter-chip on' : 'filter-chip'} aria-pressed={on}
                  onClick={() => set('audiences', on ? v.audiences.filter((x) => x !== c.slug) : [...v.audiences, c.slug])}>
                  {c.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="field"><label htmlFor="p">מחיר</label><input id="p" placeholder="לדוגמה: 450 ש״ח, או ללא עלות" value={v.price_text} onChange={(e) => set('price_text', e.target.value)} /></div>
        <div className="field"><label htmlFor="r">קישור להרשמה</label><input id="r" type="url" dir="ltr" placeholder="https://" value={v.registration_url} onChange={(e) => set('registration_url', e.target.value)} /></div>
        <div className="field"><label htmlFor="sc">טלפון או מייל ליצירת קשר *</label><input id="sc" required value={v.submitter_contact} onChange={(e) => set('submitter_contact', e.target.value)} /><span className="help">לא יוצג באתר. משמש את הצוות אם יש שאלה על הפעילות.</span></div>
        <button type="submit" className="btn btn-primary" disabled={state === 'saving'}>{state === 'saving' ? 'שולח...' : 'שליחה לבדיקה'}</button>
      </form>
    </section>
  );
}
