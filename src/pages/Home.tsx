import { Link } from 'react-router-dom';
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
          <h2>ספריית התרגולים בדרך</h2>
          <p className="muted">כאן יופיע בכל יום תרגול קצר שנבחר בשבילכם.</p>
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
        <div className="trust-partners">
          <strong>בשיתוף אוניברסיטת תל אביב והמכון לחיים ותודעה</strong>
          <span className="muted">התכנית לבתי ספר מוכרת על ידי משרד החינוך</span>
        </div>
      </section>
    </>
  );
}
