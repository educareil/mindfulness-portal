import type { ReactNode } from 'react';

// טקסט עשיר פשוט: פסקאות מופרדות בשורה ריקה, "## " כותרת ביניים, שורות "- " רשימה
export function renderBody(body: string): ReactNode[] {
  return body.split(/\n{2,}/).map((block, i) => {
    const t = block.trim();
    if (t.startsWith('## ')) return <h2 key={i}>{t.slice(3)}</h2>;
    const lines = t.split('\n');
    if (lines.every((l) => l.trim().startsWith('- '))) {
      return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>;
    }
    return <p key={i}>{t}</p>;
  });
}
