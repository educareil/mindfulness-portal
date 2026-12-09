import { Link } from 'react-router-dom';

export default function DirectoryTabs({ active }: { active: 'people' | 'venues' }) {
  return (
    <nav className="dir-tabs" aria-label="סוג אינדקס">
      <Link to="/directory" aria-current={active === 'people' ? 'page' : undefined} className={active === 'people' ? 'on' : ''}>אנשי מקצוע</Link>
      <Link to="/directory/venues" aria-current={active === 'venues' ? 'page' : undefined} className={active === 'venues' ? 'on' : ''}>מרחבים וריטריטים</Link>
    </nav>
  );
}
