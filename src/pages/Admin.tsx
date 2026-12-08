import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// טבלאות שמוצגות בסקירה. הספירה עוברת דרך כללי ההרשאה: מנהל רואה גם טיוטות וממתינים.
const tables = [
  { name: 'practices', label: 'תרגולים' },
  { name: 'articles', label: 'מאמרים' },
  { name: 'courses', label: 'קורסים' },
  { name: 'instructors', label: 'אנשי מקצוע' },
  { name: 'events', label: 'אירועים' },
  { name: 'profiles', label: 'משתמשים' },
] as const;

export default function Admin() {
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const [pending, setPending] = useState<number | null>(null);

  useEffect(() => {
    tables.forEach(async (t) => {
      const { count, error } = await supabase.from(t.name).select('*', { count: 'exact', head: true });
      setCounts((c) => ({ ...c, [t.name]: error ? null : count ?? 0 }));
    });
    supabase
      .from('instructors')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')
      .then(({ count }) => setPending(count ?? 0));
  }, []);

  return (
    <section className="container page">
      <h1>ממשק הניהול</h1>
      <p className="muted">סקירה ראשונית. עריכת תוכן ותור האישורים ייבנו בחלקים הבאים.</p>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--s-4)' }}>
        {tables.map((t) => (
          <li key={t.name} className="card">
            <span className="muted">{t.label}</span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem' }}>
              <bdi>{counts[t.name] === undefined ? '...' : counts[t.name] ?? 'שגיאה'}</bdi>
            </div>
          </li>
        ))}
      </ul>
      <p>
        אנשי מקצוע שממתינים לאישור: <strong><bdi>{pending ?? '...'}</bdi></strong>
      </p>
    </section>
  );
}
