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
const origin = process.env.SITE_ORIGIN || 'https://educareil.github.io';

function readEnv(file: string): Record<string, string> {
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, 'utf8').split('\n').filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1).trim()]),
  );
}
const env = { ...readEnv('.env.production'), ...process.env } as Record<string, string>;

type Entry = { path: string; title: string; description: string };
const entries: Entry[] = sitePages.map((p) => ({ path: p.path, title: p.path === '/' ? SITE_NAME : `${p.title} | ${SITE_NAME}`, description: p.description }));

try {
  const res = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/practices?select=id,title,intro&status=eq.published`, {
    headers: { apikey: env.VITE_SUPABASE_ANON_KEY },
  });
  if (res.ok) {
    const rows = (await res.json()) as { id: string; title: string; intro: string | null }[];
    for (const r of rows) {
      entries.push({ path: `/practices/${r.id}`, title: `${r.title} | ${SITE_NAME}`, description: r.intro || `תרגול מיינדפולנס מונחה: ${r.title}` });
    }
    console.log(`נוספו ${rows.length} עמודי תרגול`);
  } else {
    console.warn('לא הצלחתי לקרוא תרגולים מ-Supabase:', res.status);
  }
} catch (e) {
  console.warn('לא הצלחתי לקרוא תרגולים מ-Supabase:', (e as Error).message);
}

for (const e of entries) {
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(e.title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(e.description)}" />`);
  const dir = join(dist, e.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));

const privatePaths = ['/login', '/account', '/admin'];
const urls = entries.filter((e) => !privatePaths.includes(e.path)).map((e) => `  <url><loc>${origin}${base}${e.path === '/' ? '/' : e.path}</loc></url>`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nDisallow: ${base}/admin\nDisallow: ${base}/account\nSitemap: ${origin}${base}/sitemap.xml\n`);
console.log(`נוצרו ${entries.length} עמודים סטטיים ו-sitemap.xml`);
