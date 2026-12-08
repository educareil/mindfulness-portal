import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container page">
      <h1>העמוד לא נמצא</h1>
      <p className="muted">ייתכן שהקישור שגוי או שהעמוד הועבר.</p>
      <Link to="/" className="btn btn-primary">חזרה לדף הבית</Link>
    </section>
  );
}
