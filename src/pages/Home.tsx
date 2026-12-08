import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { formatDuration, PRACTICE_FIELDS, type Practice } from '../lib/practices';
import './home.css';

const audiences = [
  { slug: 'parents', title: 'הורים ומשפחות', sub: 'הורות קשובה, ויסות ויחסים' },
  { slug: 'educators', title: 'מורים ואנשי חינוך', sub: 'תרגול לכיתה ולצוות' },
  { slug: 'therapists', title: 'אנשי טיפול', sub: 'יישומים קליניים ומחקר' },
  { slug: 'teens', title: 'נוער', sub: 'קשב, רגשות וחוסן' },
  { slug: 'kids', title: 'ילדים בליווי מבוגר', sub: 'תרגולים קצרים לעשות יחד' },
  { slug: 'seniors', title: 'גיל שלישי', sub: 'קשב, משמעות וחמלה' },
  { slug: 'beginners', title: 'מתחילים', sub: 'מה זה ואיך מתחילים' },
  { slug: 'experienced', title: 'מתרגלים ותיקים', sub: 'העמקה, ריטריטים והכשרות' },
];

const dots = ['var(--edu-green-light)', 'var(--edu-teal)', 'var(--edu-yellow)', 'var(--edu-orange)'];

export default function Home() {
  const [today, setToday] = useState<Practice | null | undefined>(undefined);

  // תרגול היום: תרגול מסומן, ואם אין, התרגול האחרון שפורסם
  useEffect(() => {
    supabase
      .from('practices')
      .select(PRACTICE_FIELDS)
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(1)
      .then(({ data }) => setToday(((data as Practice[]) ?? [])[0] ?? null));
  }, []);

  return (
    <>
      <section className="container hero">
        <div className="hero-text">
          <span className="badge">פורטל פתוח, ללא תשלום</span>
          <h1>מיינדפולנס לכל גיל, לכל מקום, לכל רגע</h1>
          <p className="lead">
            תרגולים מונחים, ידע מבוסס מחקר ואנשי מקצוע בתחום הקשיבות והחמלה. מותאם להורים, לאנשי חינוך,
            לאנשי טיפול, לנוער ולכל מי שרוצה להתחיל.
          </p>
          <div className="hero-actions">
            <Link to="/practices" className="btn btn-primary">להתחיל לתרגל</Link>
            <Link to="/knowledge" className="btn btn-secondary">מה זה מיינדפולנס</Link>
          </div>
        </div>
        <div className="hero-card card" aria-label="תרגול היום">
          <span className="hero-sun" aria-hidden="true" />
          <p className="eyebrow">תרגול היום</p>
          {today ? (
            <>
              <h2>{today.title}</h2>
              {today.intro && <p className="muted">{today.intro}</p>}
              <p className="muted">{formatDuration(today.duration_sec)}</p>
              <Link to={`/practices/${today.id}`} className="btn btn-primary">לתרגול</Link>
            </>
          ) : (
            <>
              <h2>ספריית התרגולים בדרך</h2>
              <p className="muted">כאן יופיע בכל יום תרגול קצר שנבחר בשבילכם.</p>
            </>
          )}
        </div>
      </section>

      <section className="container section" aria-labelledby="who">
        <h2 id="who">מאיפה מתחילים?</h2>
        <p className="muted">בחרו מי אתם, ונציג תרגולים ותכנים שמתאימים לכם.</p>
        <ul className="audience-grid">
          {audiences.map((a, i) => (
            <li key={a.slug}>
              <Link to={`/practices?audience=${a.slug}`} className="card audience-card">
                <span className="audience-dot" style={{ background: dots[i % dots.length] }} aria-hidden="true" />
                <span className="audience-title">{a.title}</span>
                <span className="muted audience-sub">{a.sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section trust" aria-label="על המרכז">
        <div><span className="stat"><bdi>2,000+</bdi></span><span className="muted">אנשי מקצוע שהוכשרו</span></div>
        <div><span className="stat"><bdi>200,000+</bdi></span><span className="muted">ילדים ובני נוער</span></div>
        <div><span className="stat"><bdi>85</bdi></span><span className="muted">מוסדות</span></div>
      </section>
    </>
  );
}
