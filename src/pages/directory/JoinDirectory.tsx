import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useCodes } from '../../lib/practices';
import { CRITERIA, CRITERIA_COMMON, PROFILE_TYPES, type Instructor } from './directory';
import '../forms.css';
import '../practices/practices.css';
import '../events/events.css';
import './directory.css';

const empty = {
  profile_type: 'teacher' as Instructor['profile_type'],
  name: '', bio: '', training: '', credentials: '', specialties: '', city: '', online: false,
  contact_email: '', website_url: '', audiences: [] as string[], ethics: false,
};

export default function JoinDirectory() {
  const { session } = useAuth();
  const codes = useCodes();
  const [v, setV] = useState(empty);
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const set = <K extends keyof typeof empty>(k: K, val: (typeof empty)[K]) => setV((o) => ({ ...o, [k]: val }));

  const criteria = (
    <section className="card criteria" aria-labelledby="crit-h">
      <h2 id="crit-h">מי יכול להצטרף</h2>
      {Object.entries(CRITERIA).map(([t, list]) => (
        <div key={t}>
          <h3>{PROFILE_TYPES[t as Instructor['profile_type']]}</h3>
          <ul>{list.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      ))}
      <h3>לכולם</h3>
      <ul>{CRITERIA_COMMON.map((c) => <li key={c}>{c}</li>)}</ul>
      <p className="muted" style={{ margin: 0 }}>אותם כללים לכל המצטרפים, כולל בוגרי Educare. אין דירוג בתשלום, וסדר התצוגה אקראי.</p>
    </section>
  );

  if (state === 'done') {
    return (
      <section className="container page narrow">
        <h1>תודה, הבקשה התקבלה</h1>
        <p>הצוות יבדוק את הפרטים מול הקריטריונים, ואם יהיו שאלות ניצור קשר במייל שמסרת. אחרי האישור הפרופיל יופיע באינדקס.</p>
        <Link to="/directory" className="btn btn-primary">לאינדקס</Link>
      </section>
    );
  }

  if (!session) {
    return (
      <section className="container page narrow">
        <h1>הצטרפות לאינדקס אנשי המקצוע</h1>
        {criteria}
        <p>כדי להגיש בקשה צריך להיכנס לאתר. ההרשמה חינמית.</p>
        <Link to="/login" className="btn btn-primary">כניסה</Link>
      </section>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('saving');
    const { error } = await supabase.from('instructors').insert({
      submitted_by: session.user.id,
      status: 'pending',
      is_educare_affiliated: false,
      ethics_accepted_at: new Date().toISOString(),
      profile_type: v.profile_type,
      name: v.name.trim(),
      bio: v.bio.trim() || null,
      training: v.training.trim() || null,
      credentials: v.credentials.trim() || null,
      specialties: v.specialties.split(',').map((s) => s.trim()).filter(Boolean),
      city: v.city.trim() || null,
      online: v.online,
      contact_email: v.contact_email.trim() || null,
      website_url: v.website_url.trim() || null,
      audiences: v.audiences,
    });
    if (error) {
      console.error(error.message);
      setState('error');
    } else setState('done');
  };

  return (
    <section className="container page narrow">
      <h1>הצטרפות לאינדקס אנשי המקצוע</h1>
      {criteria}
      {state === 'error' && <p role="alert" className="form-error banner">אופס, השליחה נכשלה. בדקו שכל שדות החובה מולאו ונסו שוב.</p>}

      <form onSubmit={submit} className="stack-form">
        <div className="field"><label htmlFor="pt">סוג פרופיל *</label>
          <select id="pt" value={v.profile_type} onChange={(e) => set('profile_type', e.target.value as Instructor['profile_type'])}>
            {Object.entries(PROFILE_TYPES).map(([s, l]) => <option key={s} value={s}>{l}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="n">שם מלא *</label><input id="n" required value={v.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div className="field"><label htmlFor="tr">הכשרה במיינדפולנס *</label><textarea id="tr" rows={3} required value={v.training} onChange={(e) => set('training', e.target.value)} /><span className="help">שם התוכנית, המוסד והשנה.</span></div>
        <div className="field"><label htmlFor="cr">השכלה, רישיון או הסמכה מקצועית</label><textarea id="cr" rows={3} value={v.credentials} onChange={(e) => set('credentials', e.target.value)} /><span className="help">במטפלים: מקצוע ומספר רישיון. באקדמיה: מוסד ופרסומים.</span></div>
        <div className="field"><label htmlFor="b">על עצמי</label><textarea id="b" rows={5} value={v.bio} onChange={(e) => set('bio', e.target.value)} /><span className="help">מה אני מציע ולמי. יוצג בפרופיל.</span></div>
        <div className="field"><label htmlFor="sp">תחומי התמחות</label><input id="sp" placeholder="לדוגמה: חרדה, הורות, בתי ספר" value={v.specialties} onChange={(e) => set('specialties', e.target.value)} /><span className="help">מופרדים בפסיקים.</span></div>
        <fieldset className="field">
          <legend>עם מי אני עובד</legend>
          <div className="chips">
            {codes?.audiences.filter((c) => c.slug !== 'all').map((c) => {
              const on = v.audiences.includes(c.slug);
              return (
                <button key={c.slug} type="button" className={on ? 'filter-chip on' : 'filter-chip'} aria-pressed={on}
                  onClick={() => set('audiences', on ? v.audiences.filter((x) => x !== c.slug) : [...v.audiences, c.slug])}>{c.label}</button>
              );
            })}
          </div>
        </fieldset>
        <div className="field"><label htmlFor="c">עיר</label><input id="c" value={v.city} onChange={(e) => set('city', e.target.value)} /></div>
        <div className="field field-check"><input id="o" type="checkbox" checked={v.online} onChange={(e) => set('online', e.target.checked)} /><label htmlFor="o">עובד גם במפגשים מקוונים</label></div>
        <div className="field"><label htmlFor="em">מייל ליצירת קשר *</label><input id="em" type="email" dir="ltr" required value={v.contact_email} onChange={(e) => set('contact_email', e.target.value)} /><span className="help">יוצג בפרופיל, כדי שאפשר יהיה לפנות אליך.</span></div>
        <div className="field"><label htmlFor="w">אתר</label><input id="w" type="url" dir="ltr" placeholder="https://" value={v.website_url} onChange={(e) => set('website_url', e.target.value)} /></div>
        <div className="field field-check">
          <input id="eth" type="checkbox" required checked={v.ethics} onChange={(e) => set('ethics', e.target.checked)} />
          <label htmlFor="eth">אני מצהיר שהפרטים נכונים, שאני עומד בקריטריונים ושאפעל לפי כללי האתיקה של הפורטל. *</label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={state === 'saving'}>{state === 'saving' ? 'שולח...' : 'שליחת בקשה'}</button>
      </form>
    </section>
  );
}
