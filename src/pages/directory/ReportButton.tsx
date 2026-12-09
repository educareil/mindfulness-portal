import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';

// דיווח מהקהל על פרופיל, מרחב או פעילות. מגיע לממשק הניהול.
export default function ReportButton({ itemType, itemId }: { itemType: 'instructor' | 'venue' | 'event'; itemId: string }) {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');

  if (state === 'done') return <p role="status" className="muted small-meta">תודה, הדיווח התקבל והצוות יבדוק אותו.</p>;
  if (!open) return <button type="button" className="link-button small-meta" onClick={() => setOpen(true)}>דיווח על פרטים שגויים או בעיה</button>;
  if (!session) return <p className="muted small-meta">כדי לדווח צריך <Link to="/login">להיכנס לאתר</Link>.</p>;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('saving');
    const { error } = await supabase.from('reports').insert({ item_type: itemType, item_id: itemId, reason: reason.trim(), reporter_id: session.user.id });
    if (error) {
      console.error(error.message);
      setState('error');
    } else setState('done');
  };

  return (
    <form onSubmit={submit} className="card report-form">
      <label htmlFor="rep">מה לא תקין?</label>
      <textarea id="rep" rows={3} required minLength={3} maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} />
      {state === 'error' && <p role="alert" className="form-error">אופס, השליחה נכשלה. נסו שוב.</p>}
      <div className="practice-actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={state === 'saving'}>שליחה</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>ביטול</button>
      </div>
    </form>
  );
}
