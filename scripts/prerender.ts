// יוצר אחרי הבנייה עותק של index.html לכל נתיב, עם כותרת ותיאור משלו, ו-sitemap.xml.
// כך GitHub Pages מחזיר קוד 200 לכל כתובת, וגוגל רואה כותרת נכונה.
// תרגולים מפורסמים נקראים מ-Supabase בזמן הבנייה (מפתח ציבורי, דרך כללי ההרשאה).
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { sitePages, SITE_NAME } from '../src/app/siteMap.ts';

const dist = 'dist';
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// כתובת האתר המלאה לצורך sitemap
const base = (process.env.VITE_BASE || '/').replace(/\/$/, '');
const origin = process.env.SITE_ORIGIN || (base ? 'https://educareil.github.io' : 'https://mindfulness.educare.co.il');

function readEnv(file: string): Record<string, string> {
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, 'utf8').split('\n').filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1).trim()]),
  );
}
const env = { ...readEnv('.env.production'), ...process.env } as Record<string, string>;

type Entry = { path: string; title: string; description: string };
const entries: Entry[] = sitePages.map((p) => ({ path: p.path, title: p.path === '/' ? SITE_NAME : `${p.title} | ${SITE_NAME}`, description: p.description }));

// תוכן מפורסם מ-Supabase: עמוד סטטי לכל פריט
const dynamic = [
  { table: 'practices', status: 'published', fields: 'id,title,intro', prefix: '/practices', desc: (r: Row) => r.intro || `תרגול מיינדפולנס מונחה: ${r.title}` },
  { table: 'articles', status: 'published', fields: 'id,title,summary', prefix: '/knowledge', desc: (r: Row) => r.summary || `${r.title}: ידע ומחקר על מיינדפולנס` },
  { table: 'courses', status: 'published', fields: 'id,title,description', prefix: '/courses', desc: (r: Row) => (r.description || `${r.title}: קורס מיינדפולנס`).slice(0, 160) },
  { table: 'instructors', status: 'approved', fields: 'id,title:name,bio', prefix: '/directory', desc: (r: Row) => (r.bio || `${r.title}: איש מקצוע במיינדפולנס`).slice(0, 160) },
  { table: 'venues', status: 'approved', fields: 'id,title:name,description', prefix: '/directory/venues', desc: (r: Row) => (r.description || `${r.title}: מרחב למיינדפולנס`).slice(0, 160) },
  { table: 'events', fields: 'id,title,description', prefix: '/events', status: 'approved', desc: (r: Row) => (r.description || `${r.title}: פעילות מיינדפולנס`).slice(0, 160) },
];
type Row = { id: string; title: string; intro?: string | null; summary?: string | null; description?: string | null; bio?: string | null };
for (const d of dynamic) {
  try {
    const res = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${d.table}?select=${d.fields}&status=eq.${d.status ?? 'published'}`, {
      headers: { apikey: env.VITE_SUPABASE_ANON_KEY },
    });
    if (!res.ok) {
      console.warn(`לא הצלחתי לקרוא ${d.table}:`, res.status);
      continue;
    }
    const rows = (await res.json()) as Row[];
    for (const r of rows) entries.push({ path: `${d.prefix}/${r.id}`, title: `${r.title} | ${SITE_NAME}`, description: d.desc(r) });
    console.log(`נוספו ${rows.length} עמודים מ-${d.table}`);
  } catch (e) {
    console.warn(`לא הצלחתי לקרוא ${d.table}:`, (e as Error).message);
  }
}

for (const e of entries) {
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(e.title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(e.description)}" />`);
  const dir = join(dist, e.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

// ב-GitHub Pages (תת-תיקייה) 404.html משמש כמעבר לאפליקציה. ב-Cloudflare Pages (שורש) אין 404.html,
// וכך כל כתובת שאין לה קובץ מקבלת את index.html עם קוד 200.
if (base) copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));

const privatePaths = ['/login', '/account', '/admin'];
const urls = entries.filter((e) => !privatePaths.includes(e.path)).map((e) => `  <url><loc>${origin}${base}${e.path === '/' ? '/' : e.path}</loc></url>`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nDisallow: ${base}/admin\nDisallow: ${base}/account\nSitemap: ${origin}${base}/sitemap.xml\n`);
console.log(`נוצרו ${entries.length} עמודים סטטיים ו-sitemap.xml`);
