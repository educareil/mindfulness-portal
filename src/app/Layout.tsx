import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { navPages, sitePages, SITE_NAME } from './siteMap';
import { useAuth } from '../lib/auth';
import './layout.css';

export const DISCLAIMER = 'התוכן באתר אינו תחליף לייעוץ, אבחון או טיפול מקצועי.';

const BASE = import.meta.env.BASE_URL;

function Wordmark() {
  return (
    <span className="wordmark">
      <span className="wordmark-logo" aria-hidden="true">
        <img src={`${BASE}brand/mark.png`} alt="" width="34" height="19" />
      </span>
      <span>
        <span className="wordmark-title">פורטל המיינדפולנס</span>
        <span className="wordmark-sub">של Educare</span>
      </span>
    </span>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, state } = useLocation();
  const { session, profile } = useAuth();

  // סגירת התפריט וכותרת עמוד מעודכנת בכל מעבר עמוד
  useEffect(() => {
    setMenuOpen(false);
    const page = sitePages.find((p) => p.path === pathname);
    document.title = page && page.path !== '/' ? `${page.title} | ${SITE_NAME}` : SITE_NAME;
    if (!(state as { keepScroll?: boolean } | null)?.keepScroll) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">דילוג לתוכן</a>

      <header className="site-header">
        <div className="header-bar header-row">
          <Link to="/" className="brand" aria-label={`${SITE_NAME}, דף הבית`}>
            <Wordmark />
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="visually-hidden">{menuOpen ? 'סגירת התפריט' : 'פתיחת התפריט'}</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>

          <nav id="main-nav" aria-label="ניווט ראשי" className={menuOpen ? 'main-nav open' : 'main-nav'}>
            <ul>
              {navPages.map((p) => (
                <li key={p.path}>
                  {/* "אנשי מקצוע" לא מסומן כפעיל בעמודי "מרחבים", שהכתובת שלהם מתחילה באותו נתיב */}
                  {p.path === '/directory' && pathname.startsWith('/directory/venues')
                    ? <Link to={p.path}>{p.title}</Link>
                    : <NavLink to={p.path}>{p.title}</NavLink>}
                </li>
              ))}
            </ul>
            <div className="nav-actions">
              {session ? (
                <>
                  {profile?.role === 'admin' && (
                    <Link to="/admin" className="btn btn-sm btn-ghost-light">ניהול</Link>
                  )}
                  <Link to="/account" className="btn btn-sm btn-sun">האזור האישי</Link>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-sm btn-ghost-light">כניסה</Link>
                  <Link to="/login?mode=signup" className="btn btn-sm btn-sun">הצטרפות חינם</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-row">
          <img src={`${BASE}brand/logo-he-on-color.png`} alt="המרכז לחינוך קשוב ואכפתי" width="88" height="90" className="footer-logo" />
          <p className="disclaimer">{DISCLAIMER}</p>
          <nav aria-label="קישורי תחתית">
            <ul>
              <li><Link to="/legal/accessibility">הצהרת נגישות</Link></li>
              <li><Link to="/legal/privacy">מדיניות פרטיות</Link></li>
              <li><Link to="/legal/terms">תנאי שימוש</Link></li>
              <li><Link to="/legal/purchase">תקנון רכישה וביטול</Link></li>
              <li><Link to="/contact">צור קשר</Link></li>
            </ul>
          </nav>
          <p className="copyright">
            פורטל של <a href="https://www.educare.co.il">המרכז לחינוך קשוב ואכפתי</a> (ע"ר)
          </p>
        </div>
      </footer>
    </>
  );
}
