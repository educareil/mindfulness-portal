import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { AudioField } from './EntityForm';

type Lesson = { id: string; position: number; title: string; body: string | null; audio_path: string | null; youtube_id: string | null; duration_sec: number | null; is_preview: boolean };
// קישור יוטיוב או מזהה סרטון בלבד: מחזיר את המזהה (11 תווים), או null
function youtubeId(v: string): string | null {
  const t = v.trim();
  if (!t) return null;
  const m = t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/) ?? t.match(/^([A-Za-z0-9_-]{11})$/);
  return m ? m[1] : null;
}

const blank = { title: '', body: '', audio_path: null as string | null, youtube: '', duration_min: '', is_preview: false };

// עריכת השיעורים של קורס: הוספה, עריכה, מחיקה ושינוי סדר
export default function LessonsEditor({ courseId }: { courseId: string }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () =>
    supabase.from('lessons').select('id, position, title, body, audio_path, youtube_id, duration_sec, is_preview').eq('course_id', courseId).order('position')
      .then(({ data }) => setLessons((data as Lesson[]) ?? []));
  useEffect(() => { load(); }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (l: Lesson | null) => {
    setMsg(null);
    setEditing(l ? l.id : 'new');
    setForm(l ? { title: l.title, body: l.body ?? '', audio_path: l.audio_path, youtube: l.youtube_id ?? '', duration_min: l.duration_sec ? String(Math.round(l.duration_sec / 60)) : '', is_preview: l.is_preview } : blank);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const row = {
      title: form.title.trim(),
      body: form.body.trim() || null,
      audio_path: form.audio_path,
      youtube_id: youtubeId(form.youtube),
      duration_sec: form.duration_min ? Math.round(Number(form.duration_min) * 60) : null,
      is_preview: form.is_preview,
    };
    const res = editing === 'new'
      ? await supabase.from('lessons').insert({ ...row, course_id: courseId, position: (lessons.at(-1)?.position ?? 0) + 1 })
      : await supabase.from('lessons').update(row).eq('id', editing!);
    if (res.error) {
      console.error(res.error.message);
      setMsg('אופס, שמירת השיעור נכשלה. נסו שוב.');
      return;
    }
    setEditing(null);
    setMsg('השיעור נשמר.');
    load();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (error) { console.error(error.message); setMsg('אופס, המחיקה נכשלה. נסו שוב.'); return; }
    setEditing(null);
    setMsg('השיעור נמחק.');
    load();
  };

  // החלפת מקום בין שני שיעורים. מקום זמני שלילי כדי לא להתנגש בייחודיות של המיקום.
  const move = async (i: number, dir: -1 | 1) => {
    const a = lessons[i], b = lessons[i + dir];
    if (!a || !b) return;
    await supabase.from('lessons').update({ position: -1 }).eq('id', a.id);
    await supabase.from('lessons').update({ position: a.position }).eq('id', b.id);
    await supabase.from('lessons').update({ position: b.position }).eq('id', a.id);
    load();
  };

  return (
    <section className="card lessons-editor" aria-labelledby="lessons-h">
      <h2 id="lessons-h">שיעורים</h2>
      {msg && <p role="status" className="banner">{msg}</p>}
      {lessons.length === 0 && <p className="muted">עוד אין שיעורים בקורס.</p>}
      <ol className="lesson-admin-list">
        {lessons.map((l, i) => (
          <li key={l.id}>
            <span className="lesson-admin-title">{l.title}{l.is_preview && <span className="badge">שיעור לדוגמה</span>}</span>
            <span className="lesson-admin-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`הזזת ${l.title} למעלה`}>למעלה</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => move(i, 1)} disabled={i === lessons.length - 1} aria-label={`הזזת ${l.title} למטה`}>למטה</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => open(l)}>עריכה</button>
            </span>
          </li>
        ))}
      </ol>
      {editing === null && <button type="button" className="btn btn-primary" onClick={() => open(null)}>הוספת שיעור</button>}

      {editing !== null && (
        <form onSubmit={save} className="admin-form lesson-form">
          <h3>{editing === 'new' ? 'שיעור חדש' : 'עריכת שיעור'}</h3>
          <div className="field"><label htmlFor="lt">כותרת *</label><input id="lt" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="field"><label htmlFor="lb">תוכן השיעור</label><textarea id="lb" rows={8} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /><span className="help">שורה ריקה בין פסקאות. כותרת ביניים: שורה שמתחילה ב-## ורווח. רשימה: שורות שמתחילות במקף ורווח.</span></div>
          <AudioField id="la" label="קובץ שמע" help={null} value={form.audio_path} premium={false} onChange={(v) => setForm({ ...form, audio_path: (v as string | null) ?? null })} />
          <div className="field"><label htmlFor="lyt">סרטון יוטיוב</label><input id="lyt" type="text" dir="ltr" value={form.youtube} onChange={(e) => setForm({ ...form, youtube: e.target.value })} aria-describedby="lyt-h" /><small id="lyt-h" className="muted">מדביקים את הקישור לסרטון, או רק את המזהה שלו (11 תווים).</small></div>
          <div className="field"><label htmlFor="ld">משך בדקות</label><input id="ld" type="number" min={0} dir="ltr" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} /></div>
          <div className="field field-check"><input id="lp" type="checkbox" checked={form.is_preview} onChange={(e) => setForm({ ...form, is_preview: e.target.checked })} /><label htmlFor="lp">שיעור לדוגמה (פתוח לכולם גם בקורס בתשלום)</label></div>
          <div className="lesson-admin-actions">
            <button type="submit" className="btn btn-primary">שמירת שיעור</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>ביטול</button>
            {editing !== 'new' && <button type="button" className="btn btn-danger" onClick={() => remove(editing)}>מחיקת שיעור</button>}
          </div>
        </form>
      )}
    </section>
  );
}
