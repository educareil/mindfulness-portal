import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { entityByTable, type Field, type Option } from './entities';
import LessonsEditor from './LessonsEditor';
import '../forms.css';
import './admin.css';

type Values = Record<string, unknown>;
type Codes = Record<string, Option[]>;

// המרות בין ערכי מסד הנתונים לשדות הטופס
const toLocalInput = (iso: unknown) => {
  if (!iso) return '';
  const d = new Date(String(iso));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function cleanForSave(fields: Field[], values: Values) {
  const out: Values = { status: values.status };
  for (const f of fields) {
    const v = values[f.name];
    if (f.type === 'number') out[f.name] = v === '' || v === null || v === undefined ? null : Number(v);
    else if (f.type === 'boolean') out[f.name] = Boolean(v);
    else if (f.type === 'codes' || f.type === 'tags') out[f.name] = Array.isArray(v) ? v : [];
    else if (f.type === 'datetime') out[f.name] = v ? new Date(String(v)).toISOString() : null;
    else out[f.name] = typeof v === 'string' && v.trim() === '' ? null : v ?? null;
  }
  return out;
}

export default function EntityForm() {
  const { entity: table, id } = useParams();
  const entity = entityByTable(table);
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [values, setValues] = useState<Values | null>(null);
  const [codes, setCodes] = useState<Codes>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const topMsg = useRef<HTMLParagraphElement>(null);

  // אחרי שמירה: גלילה להודעה בראש הדף
  useEffect(() => {
    if (message) topMsg.current?.scrollIntoView({ block: 'center' });
  }, [message]);

  // טבלאות הקוד (קהלים, צרכים, גילאים, סוגי תרגול)
  useEffect(() => {
    (['audiences', 'needs', 'age_ranges', 'practice_categories'] as const).forEach(async (t) => {
      const { data } = await supabase.from(t).select('slug, label').order('position');
      setCodes((c) => ({ ...c, [t]: (data ?? []).map((r) => ({ value: r.slug as string, label: r.label as string })) }));
    });
  }, []);

  // רשימות בחירה מטבלאות אחרות (מנחים, מרחבים)
  useEffect(() => {
    entity?.fields.forEach(async (f) => {
      if (f.type !== 'ref') return;
      const { data } = await supabase.from(f.table).select('id, name').eq('status', 'approved').order('name');
      setCodes((c) => ({ ...c, [`ref:${f.table}`]: (data ?? []).map((r) => ({ value: r.id as string, label: r.name as string })) }));
    });
  }, [entity]);

  useEffect(() => {
    if (!entity) return;
    if (isNew) {
      setValues({ ...entity.defaults });
      return;
    }
    if ((window.history.state?.usr as { saved?: boolean } | undefined)?.saved) setMessage({ kind: 'ok', text: 'נשמר.' });
    supabase.from(entity.table).select('*').eq('id', id!).maybeSingle().then(({ data, error }) => {
      if (error || !data) setMessage({ kind: 'error', text: 'הרשומה לא נמצאה.' });
      setValues((data as Values) ?? {});
    });
  }, [entity, id, isNew]);

  if (!entity) return <section className="container page"><h1>לא נמצא</h1></section>;
  if (!values) return <section className="container page"><p className="muted">טוען...</p></section>;

  const set = (name: string, v: unknown) => setValues((prev) => ({ ...prev!, [name]: v }));

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const row = cleanForSave(entity.fields, values);
    if (row.status === 'published' && !values.published_at) row.published_at = new Date().toISOString();
    if (entity.table === 'instructors' && row.status === 'approved' && !values.approved_at) row.approved_at = new Date().toISOString();
    if (entity.table === 'instructors' && row.status === 'approved' && !row.renewal_due) {
      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      row.renewal_due = d.toISOString().slice(0, 10);
    }
    if (entity.table !== 'practices' && entity.table !== 'articles') delete row.published_at;

    const res = isNew
      ? await supabase.from(entity.table).insert(row).select('id').single()
      : await supabase.from(entity.table).update(row).eq('id', id!).select('*').single();
    setSaving(false);
    if (res.error) {
      // הודעות ידידותיות לשגיאות מוכרות; הפרטים הטכניים נשארים בקונסול
      console.error(res.error.message);
      const text = res.error.message.includes('research_needs_source')
        ? 'אופס, השמירה נכשלה! אין מה לדאוג, צריך רק לצרף את הפרטים: שם, קישור ושנת המקור.'
        : 'אופס, השמירה נכשלה. בדקו שכל שדות החובה מולאו ונסו שוב. אם זה חוזר, צלמו את המסך ושלחו לנו.';
      setMessage({ kind: 'error', text });
      return;
    }
    setMessage({ kind: 'ok', text: 'נשמר.' });
    // שדות שהמערכת ממלאת בשמירה (מועד חידוש, תאריך פרסום) מוצגים מיד
    if (!isNew && res.data) setValues(res.data as Values);
    if (isNew && res.data) navigate(`/admin/${entity.table}/${res.data.id}`, { replace: true, state: { saved: true, keepScroll: true } });
  };

  const remove = async () => {
    const { error } = await supabase.from(entity.table).delete().eq('id', id!);
    if (error) { console.error(error.message); setMessage({ kind: 'error', text: 'אופס, המחיקה נכשלה. נסו שוב.' }); }
    else navigate(`/admin/${entity.table}`);
  };

  return (
    <section className="container page narrow-wide">
      <p><Link to={`/admin/${entity.table}`}>{entity.label}</Link></p>
      <h1>{isNew ? `${entity.singular} חדש` : String(values[entity.titleField] || entity.singular)}</h1>

      {message && (
        <p ref={topMsg} tabIndex={-1} role={message.kind === 'error' ? 'alert' : 'status'} className={message.kind === 'error' ? 'form-error banner' : 'form-ok banner'}>
          {message.text}
        </p>
      )}

      <form className="card admin-form form-card" onSubmit={save}>
        <div className="field">
          <label htmlFor="status">סטטוס</label>
          <select id="status" value={String(values.status ?? '')} onChange={(e) => set('status', e.target.value)}>
            {entity.statusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {entity.fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} values={values} codes={codes} onChange={(v) => set(f.name, v)} />
        ))}

        {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={message.kind === 'error' ? 'form-error' : 'form-ok'}>{message.text}</p>}

        <div className="admin-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'שומר...' : 'שמירה'}</button>
          {!isNew && (confirmDelete ? (
            <>
              <button type="button" className="btn btn-danger" onClick={remove}>כן, למחוק לצמיתות</button>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmDelete(false)}>ביטול</button>
            </>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmDelete(true)}>מחיקה</button>
          ))}
        </div>
      </form>
      {entity.table === 'courses' && !isNew && <LessonsEditor courseId={id!} />}
    </section>
  );
}

function FieldInput({ field: f, value, values, codes, onChange }: { field: Field; value: unknown; values: Values; codes: Codes; onChange: (v: unknown) => void }) {
  const id = `f-${f.name}`;
  const help = f.help ? <span className="help" id={`${id}-help`}>{f.help}</span> : null;
  const describedBy = f.help ? `${id}-help` : undefined;
  const required = 'required' in f && f.required;
  const label = <label htmlFor={id}>{f.label}{required && <span aria-hidden="true"> *</span>}</label>;

  switch (f.type) {
    case 'textarea':
      return <div className="field">{label}<textarea id={id} rows={6} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} aria-describedby={describedBy} />{help}</div>;
    case 'number':
      return <div className="field">{label}<input id={id} type="number" dir="ltr" required={required} value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange(e.target.value)} aria-describedby={describedBy} />{help}</div>;
    case 'boolean':
      return (
        <div className="field field-check">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} aria-describedby={describedBy} />
          <label htmlFor={id}>{f.label}</label>{help}
        </div>
      );
    case 'select':
      return (
        <div className="field">{label}
          <select id={id} required={required} value={String(value ?? '')} onChange={(e) => onChange(e.target.value || null)} aria-describedby={describedBy}>
            {!required && <option value="">לא נבחר</option>}
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>{help}
        </div>
      );
    case 'ref':
      return (
        <div className="field">{label}
          <select id={id} value={String(value ?? '')} onChange={(e) => onChange(e.target.value || null)} aria-describedby={describedBy}>
            <option value="">לא נבחר</option>
            {(codes[`ref:${f.table}`] ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>{help}
        </div>
      );
    case 'code':
      return (
        <div className="field">{label}
          <select id={id} value={String(value ?? '')} onChange={(e) => onChange(e.target.value || null)}>
            <option value="">לא נבחר</option>
            {(codes[f.table] ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      );
    case 'codes': {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <fieldset className="field codes">
          <legend>{f.label}</legend>
          <div className="code-chips">
            {(codes[f.table] ?? []).map((o) => {
              const on = arr.includes(o.value);
              return (
                <label key={o.value} className={on ? 'chip on' : 'chip'}>
                  <input type="checkbox" checked={on} onChange={() => onChange(on ? arr.filter((x) => x !== o.value) : [...arr, o.value])} />
                  {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      );
    }
    case 'tags': {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="field">{label}
          <input id={id} type="text" defaultValue={arr.join(', ')} onBlur={(e) => onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} aria-describedby={describedBy} />{help}
        </div>
      );
    }
    case 'datetime':
      return <div className="field">{label}<input id={id} type="datetime-local" required={required} value={toLocalInput(value)} onChange={(e) => onChange(e.target.value)} />{help}</div>;
    case 'audio':
      return <AudioField id={id} label={f.label} help={help} value={value as string | null} premium={Boolean(values.is_premium)} onChange={onChange} />;
    case 'date':
      return <div className="field">{label}<input id={id} type="date" required={required} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />{help}</div>;
    default:
      return <div className="field">{label}<input id={id} type={f.type} dir={f.type === 'text' ? undefined : 'ltr'} required={required} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} aria-describedby={describedBy} />{help}</div>;
  }
}

export function AudioField({ id, label, help, value, premium, onChange }: { id: string; label: string; help: React.ReactNode; value: string | null; premium: boolean; onChange: (v: unknown) => void }) {
  const [state, setState] = useState<'idle' | 'uploading' | 'error'>('idle');
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setState('uploading');
    const bucket = premium ? 'premium-audio' : 'public-audio';
    const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '');
    const name = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(name, file, { contentType: file.type || 'audio/mpeg' });
    if (error) {
      console.error(error.message);
      setState('error');
      return;
    }
    onChange(`${bucket}/${name}`);
    setState('idle');
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {value && <p className="muted" style={{ margin: 0 }}>קובץ נוכחי: <bdi>{value}</bdi> <button type="button" className="btn btn-secondary btn-sm" onClick={() => onChange(null)}>הסרה</button></p>}
      <input id={id} type="file" accept="audio/*" onChange={(e) => upload(e.target.files?.[0])} disabled={state === 'uploading'} />
      {state === 'uploading' && <span role="status">מעלה את הקובץ...</span>}
      {state === 'error' && <span role="alert" className="form-error">ההעלאה נכשלה. נסו שוב.</span>}
      {help}
      <span className="help">אחרי ההעלאה לוחצים "שמירה".</span>
    </div>
  );
}
