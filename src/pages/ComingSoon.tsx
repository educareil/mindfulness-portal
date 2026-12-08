import { useLocation } from 'react-router-dom';
import { sitePages } from '../app/siteMap';

// עמוד זמני לכל מסך שעוד לא נבנה
export default function ComingSoon() {
  const { pathname } = useLocation();
  const page = sitePages.find((p) => p.path === pathname);
  return (
    <section className="container page">
      <h1>{page?.title ?? 'בקרוב'}</h1>
      <p className="muted">{page?.description}</p>
      <div className="card">
        <p style={{ margin: 0 }}>העמוד הזה בבנייה ויעלה בקרוב.</p>
      </div>
    </section>
  );
}
