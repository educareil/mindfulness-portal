import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { VENUE_KINDS, type Venue } from './directory';
import '../forms.css';
import '../events/events.css';

const empty = { name: '', kind: 'practice_space' as Venue['kind'], city: '', address: '', description: '', contact: '', website_url: '' };

export default function SubmitVenue() {
  const { session } = useAuth();
  const [v, setV] = useState(empty);
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const set = <K extends keyof typeof empty>(k: K, val: (typeof empty)[K]) => setV((o) => ({ ...o, [k]: val }));

  if (!session) {
    return (
      <section className="container page narrow">
        <h1>הוספת מרחב לאינדקס</h1>
        <p>כדי להוסיף מרחב צריך להיכנס לאתר. ההרשמה חינמית.</p>
        <Link to="/login" className="btn btn-primary">כניסה</Link>
      </section>
    );
  }
  if (state === 'done') {
    return (
      <section className="container page narrow">
        <h1>תודה, המרחב התקבל</h1>
        <p>הצוות יבדוק את הפרטים, ואחרי האישור המרחב יופיע באינדקס.</p>
        <Link to="/directory/venues" className="btn btn-primary">לאינדקס המרחבים</Link>
      </section>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('saving');
    const { error } = await supabase.from('venues').insert({
      submitted_by: session.user.id,
      status: 'pending',
      name: v.name.trim(),
      kind: v.kind,
      city: v.city.trim() || null,
      address: v.address.trim() || null,
      description: v.description.trim() || null,
      contact: v.contact.trim() || null,
      website_url: v.website_url.trim() || null,
    });
    if (error) {
      console.error(error.message);
      setState('error');
    } else setState('done');
  };

  return (
    <section className="container page narrow">
      <h1>הוספת מרחב לאינדקס</h1>
      <p className="muted">מרחבי תרגול, מרכזי ריטריטים וקליניקות שמקיימים פעילות מיינדפולנס. כל מרחב נבדק לפני הפרסום.</p>
      {state === 'error' && <p role="alert" className="form-error banner">אופס, השליחה נכשלה. בדקו שכל שדות החובה מולאו ונסו שוב.</p>}
      <form onSubmit={submit} className="stack-form">
        <div className="field"><label htmlFor="n">שם המרחב *</label><input id="n" required value={v.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div className="field"><label htmlFor="k">סוג *</label>
          <select id="k" value={v.kind} onChange={(e) => set('kind', e.target.value as Venue['kind'])}>
            {Object.entries(VENUE_KINDS).map(([s, l]) => <option key={s} value={s}>{l}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="c">עיר *</label><input id="c" required value={v.city} onChange={(e) => set('city', e.target.value)} /></div>
        <div className="field"><label htmlFor="a">כתובת</label><input id="a" value={v.address} onChange={(e) => set('address', e.target.value)} /></div>
        <div className="field"><label htmlFor="d">תיאור</label><textarea id="d" rows={5} value={v.description} onChange={(e) => set('description', e.target.value)} /></div>
        <div className="field"><label htmlFor="ct">טלפון או מייל ליצירת קשר *</label><input id="ct" required value={v.contact} onChange={(e) => set('contact', e.target.value)} /><span className="help">יוצג בעמוד המרחב.</span></div>
        <div className="field"><label htmlFor="w">אתר</label><input id="w" type="url" dir="ltr" placeholder="https://" value={v.website_url} onChange={(e) => set('website_url', e.target.value)} /></div>
        <button type="submit" className="btn btn-primary" disabled={state === 'saving'}>{state === 'saving' ? 'שולח...' : 'שליחה לבדיקה'}</button>
      </form>
    </section>
  );
}
