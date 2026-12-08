// יוצר אחרי הבנייה עותק של index.html לכל נתיב במפת האתר, עם כותרת ותיאור משלו.
// כך GitHub Pages מחזיר קוד 200 לכל כתובת פנימית, וגוגל רואה כותרת נכונה.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { sitePages, SITE_NAME } from '../src/app/siteMap.ts';

const dist = 'dist';
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

for (const page of sitePages) {
  const title = page.path === '/' ? SITE_NAME : `${page.title} | ${SITE_NAME}`;
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(page.description)}" />`);
  const dir = join(dist, page.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

// כתובת שלא קיימת: האפליקציה מציגה "העמוד לא נמצא"
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
console.log(`נוצרו ${sitePages.length} עמודים סטטיים`);
