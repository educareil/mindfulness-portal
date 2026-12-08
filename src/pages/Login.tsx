import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { supabase, siteUrl } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import './forms.css';

export default function Login() {
  const { session, loading } = useAuth();
  const [params] = useSearchParams();
  const isSignup = params.get('mode') === 'signup';
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  if (!loading && session) return <Navigate to="/account" replace />;

  const sendLink = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: siteUrl('/account') },
    });
    if (error) {
      setStatus('error');
      setError('לא הצלחנו לשלוח את הקישור. בדקו את כתובת המייל ונסו שוב בעוד דקה.');
      console.error(error.message);
    } else {
      setStatus('sent');
    }
  };

  const google = async () => {
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: siteUrl('/account') },
    });
    if (error) {
      setError('הכניסה עם Google לא הצליחה. נסו שוב, או היכנסו עם קישור במייל.');
      console.error(error.message);
    }
  };

  return (
    <section className="container page narrow">
      <h1>{isSignup ? 'הצטרפות לפורטל' : 'כניסה לפורטל'}</h1>
      <p className="muted">
        {isSignup
          ? 'ההצטרפות חינמית. היא מאפשרת לשמור תרגולים, לעקוב אחרי התרגול ולקבל את המגזין.'
          : 'בלי סיסמה: נשלח אליכם קישור כניסה במייל, או שתיכנסו עם חשבון Google.'}
      </p>

      <div className="card form-card">
        <button type="button" className="btn btn-secondary google-btn" onClick={google}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3zM12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22zM6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14zM12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z" />
          </svg>
          המשך עם Google
        </button>

        <div className="divider"><span>או</span></div>

        {status === 'sent' ? (
          <div role="status" className="notice">
            <strong>הקישור נשלח.</strong> בדקו את תיבת המייל של <bdi>{email}</bdi> ולחצו על הקישור כדי להיכנס.
            אם ההודעה לא מגיעה תוך כמה דקות, בדקו גם בתיקיית הספאם.
          </div>
        ) : (
          <form onSubmit={sendLink}>
            <label htmlFor="email">כתובת מייל</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'שולח...' : 'שליחת קישור כניסה'}
            </button>
          </form>
        )}

        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </div>

      <p className="muted small">
        בכניסה לפורטל אתם מסכימים ל<Link to="/legal/terms">תנאי השימוש</Link> ול
        <Link to="/legal/privacy">מדיניות הפרטיות</Link>.
      </p>
    </section>
  );
}
