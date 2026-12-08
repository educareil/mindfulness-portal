import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import './forms.css';

const roleLabel = { user: 'משתמש', instructor: 'איש מקצוע', admin: 'מנהל' } as const;

export default function Account() {
  const { session, profile, signOut } = useAuth();
  return (
    <section className="container page narrow">
      <h1>האזור האישי</h1>
      <div className="card">
        <dl className="data-list">
          <dt>שם</dt>
          <dd>{profile?.display_name || 'לא הוגדר'}</dd>
          <dt>מייל</dt>
          <dd><bdi>{session?.user.email}</bdi></dd>
          <dt>סוג חשבון</dt>
          <dd>{profile ? roleLabel[profile.role] : 'לא נמצא פרופיל'}</dd>
        </dl>
        <p className="muted">תרגולים שמורים, התקדמות ומנוי יופיעו כאן בהמשך.</p>
        <div style={{ display: 'flex', gap: 'var(--s-3)', flexWrap: 'wrap' }}>
          {profile?.role === 'admin' && (
            <Link to="/admin" className="btn btn-primary">לממשק הניהול</Link>
          )}
          <button type="button" className="btn btn-secondary" onClick={signOut}>יציאה</button>
        </div>
      </div>
    </section>
  );
}
