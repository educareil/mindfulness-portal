import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { entities } from './admin/entities';

// ספירות דרך כללי ההרשאה: מנהל רואה גם טיוטות וממתינים
export default function Admin() {
  const [counts, setCounts] = useState<Record<string, { total: number | null; pending: number | null }>>({});
  const [users, setUsers] = useState<number | null>(null);

  useEffect(() => {
    entities.forEach(async (e) => {
      const pendingStatus = e.statusOptions.some((o) => o.value === 'pending') ? 'pending' : 'draft';
      const [all, pend] = await Promise.all([
        supabase.from(e.table).select('*', { count: 'exact', head: true }),
        supabase.from(e.table).select('*', { count: 'exact', head: true }).eq('status', pendingStatus),
      ]);
      setCounts((c) => ({ ...c, [e.table]: { total: all.error ? null : all.count ?? 0, pending: pend.error ? null : pend.count ?? 0 } }));
    });
    supabase.from('profiles').select('*', { count: 'exact', head: true }).then(({ count }) => setUsers(count ?? 0));
  }, []);

  return (
    <section className="container page">
      <h1>ממשק הניהול</h1>
      <p className="muted">משתמשים רשומים: <bdi>{users ?? '...'}</bdi></p>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--s-4)' }}>
        {entities.map((e) => {
          const c = counts[e.table];
          const waitingLabel = e.statusOptions.some((o) => o.value === 'pending') ? 'ממתינים לאישור' : 'טיוטות';
          return (
            <li key={e.table}>
              <Link to={`/admin/${e.table}`} className="card" style={{ display: 'block', textDecoration: 'none', color: 'var(--text)' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>{e.label}</span>
                <div className="muted">סה"כ: <bdi>{c ? c.total ?? 'שגיאה' : '...'}</bdi></div>
                <div className="muted">{waitingLabel}: <bdi>{c ? c.pending ?? 'שגיאה' : '...'}</bdi></div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
