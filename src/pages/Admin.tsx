import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { entities } from './admin/entities';

type Report = { id: string; item_type: 'instructor' | 'venue' | 'event'; item_id: string; reason: string; created_at: string };
const REPORT_TABLE = { instructor: 'instructors', venue: 'venues', event: 'events' } as const;
const REPORT_LABEL = { instructor: 'איש מקצוע', venue: 'מרחב', event: 'פעילות' } as const;

// ספירות דרך כללי ההרשאה: מנהל רואה גם טיוטות וממתינים
export default function Admin() {
  const [counts, setCounts] = useState<Record<string, { total: number | null; pending: number | null }>>({});
  const [users, setUsers] = useState<number | null>(null);
  const [reports, setReports] = useState<Report[]>([]);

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
    supabase.from('reports').select('id, item_type, item_id, reason, created_at').eq('handled', false).order('created_at', { ascending: false })
      .then(({ data }) => setReports((data as Report[]) ?? []));
  }, []);

  const markHandled = async (id: string) => {
    const { error } = await supabase.from('reports').update({ handled: true }).eq('id', id);
    if (!error) setReports((r) => r.filter((x) => x.id !== id));
  };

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

      <section aria-labelledby="rep-h" style={{ marginTop: 'var(--s-6)' }}>
        <h2 id="rep-h">דיווחים מהקהל</h2>
        {reports.length === 0 ? (
          <p className="muted">אין דיווחים פתוחים.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--s-3)' }}>
            {reports.map((r) => (
              <li key={r.id} className="card">
                <p style={{ marginTop: 0 }}>
                  <strong>{REPORT_LABEL[r.item_type]}</strong>{' '}
                  <span className="muted">{new Date(r.created_at).toLocaleDateString('he-IL')}</span>
                </p>
                <p>{r.reason}</p>
                <div style={{ display: 'flex', gap: 'var(--s-3)', flexWrap: 'wrap' }}>
                  <Link to={`/admin/${REPORT_TABLE[r.item_type]}/${r.item_id}`} className="btn btn-secondary btn-sm">לפריט בממשק הניהול</Link>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => markHandled(r.id)}>סימון כטופל</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
