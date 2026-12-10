import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { entityByTable } from './entities';
import './admin.css';

type Row = { id: string; status: string; created_at: string; [k: string]: unknown };

export default function EntityList() {
  const { entity: table } = useParams();
  const entity = entityByTable(table);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  // הודעה אחרי שמירה בטופס. נעלמת אחרי כמה שניות, ולא חוזרת ברענון
  const [flash, setFlash] = useState<string>((location.state as { flash?: string } | null)?.flash ?? '');
  useEffect(() => {
    if (!flash) return;
    window.scrollTo({ top: 0 });
    navigate(location.pathname, { replace: true, state: null });
    const t = setTimeout(() => setFlash(''), 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!entity) return;
    setRows(null);
    let q = supabase.from(entity.table).select(`id, status, created_at, ${entity.titleField}`).order('created_at', { ascending: false }).limit(500);
    if (filter) q = q.eq('status', filter);
    q.then(({ data, error }) => {
      if (error) setError(error.message);
      setRows((data as unknown as Row[]) ?? []);
    });
  }, [entity, filter]);

  if (!entity) return <section className="container page"><h1>לא נמצא</h1></section>;

  const statusLabel = (s: string) => entity.statusOptions.find((o) => o.value === s)?.label ?? s;

  return (
    <section className="container page">
      <p><Link to="/admin">ממשק הניהול</Link></p>
      <div className="admin-head">
        <h1>{entity.label}</h1>
        <Link to={`/admin/${entity.table}/new`} className="btn btn-primary">{`${entity.singular} חדש`}</Link>
      </div>

      <label className="admin-filter">
        <span>סינון לפי סטטוס</span>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">הכול</option>
          {entity.statusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <p role="status" className={flash ? 'form-ok banner' : 'visually-hidden'}>{flash}</p>
      {error && <p role="alert" className="form-error">שגיאה בטעינה: {error}</p>}
      {rows === null ? (
        <p className="muted">טוען...</p>
      ) : rows.length === 0 ? (
        <div className="card"><p style={{ margin: 0 }}>אין עדיין רשומות.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th scope="col">שם</th><th scope="col">סטטוס</th><th scope="col">נוצר</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Link to={`/admin/${entity.table}/${r.id}`}>{String(r[entity.titleField] || 'ללא שם')}</Link></td>
                  <td><span className={`badge status-${r.status}`}>{statusLabel(r.status)}</span></td>
                  <td>{new Date(r.created_at).toLocaleDateString('he-IL')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
