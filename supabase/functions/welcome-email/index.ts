// מייל ברוכים הבאים לפורטל, נשלח פעם אחת למשתמש אחרי שאישר את המייל או נכנס עם Google.
// האתר קורא לפונקציה אחרי כניסה. הפונקציה בודקת מי המשתמש לפי ההתחברות שלו,
// מסמנת welcome_sent_at בפעולה אטומית (כדי לא לשלוח פעמיים), ושולחת דרך Resend.
// סודות: RESEND_API_KEY (מוגדר ב-Supabase). SUPABASE_URL ומפתח הניהול (SUPABASE_SECRET_KEYS או SUPABASE_SERVICE_ROLE_KEY) מסופקים אוטומטית.
// בדיקת ה-JWT בשער כבויה (verify_jwt = false): הפונקציה מאמתת את המשתמש בעצמה עם auth.getUser.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = 'https://mindfulness.educare.co.il';
const FROM = 'פורטל המיינדפולנס של Educare <noreply@mail.educare.co.il>';
const ALLOWED_ORIGINS = [SITE, 'https://mindfulness-portal.pages.dev', 'http://localhost:5173'];

function cors(req: Request) {
  const origin = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : SITE,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

// מפתח הניהול: במערכת המפתחות החדשה SUPABASE_SECRET_KEYS (JSON), ואם אין, המפתח הישן
function adminKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
    if (keys.default) return keys.default;
  } catch { /* ignore */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function link(href: string, title: string, text: string) {
  return `<tr><td style="padding:0 0 12px;">
<a href="${SITE}${href}" style="display:block;padding:14px 18px;border:1px solid #dbe5e1;border-radius:12px;text-decoration:none;color:#1d3a37;">
<span style="display:block;font-size:16px;font-weight:700;color:#005450;">${title}</span>
<span style="display:block;font-size:14px;color:#4a6e6a;margin-top:2px;">${text}</span>
</a></td></tr>`;
}

// שם התצוגה של נרשם במייל הוא כברירת מחדל החלק שלפני ה-@. במקרה כזה פותחים ב"שלום," בלי שם.
function greetName(name: string | null | undefined, email: string): string | null {
  const n = (name ?? '').trim();
  if (!n || n.toLowerCase() === email.split('@')[0].toLowerCase()) return null;
  return n;
}

function html(name: string | null) {
  const hello = name ? `שלום ${esc(name)},` : 'שלום,';
  return `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ברוכים הבאים לפורטל המיינדפולנס</title></head>
<body style="margin:0;padding:0;background:#f1f5f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f2;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;direction:rtl;text-align:right;font-family:Assistant,Arial,Helvetica,sans-serif;color:#1d3a37;">
<tr><td style="background:#005450;padding:16px 24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="direction:rtl;"><tr>
<td width="84" style="vertical-align:middle;"><img src="${SITE}/email/logo-he-on-color.png" width="80" height="82" alt="המרכז לחינוך קשוב ואכפתי" style="display:block;border:0;outline:none;"></td>
<td style="vertical-align:middle;padding-right:16px;text-align:right;">
<div style="font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;">פורטל המיינדפולנס</div>
<div style="font-size:14px;color:#9ecf6f;margin-top:4px;">של Educare</div>
</td></tr></table>
</td></tr>
<tr><td style="padding:32px;">
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.35;color:#005450;">ברוכים הבאים לפורטל</h1>
<p style="margin:0 0 12px;font-size:17px;line-height:1.7;">${hello}</p>
<p style="margin:0 0 24px;font-size:17px;line-height:1.7;">שמחים שהצטרפת. בפורטל מחכים לך תרגולים מונחים, ידע ומחקר, קורסים ואנשי מקצוע בתחום הקשיבות. כמה מקומות טובים להתחיל בהם:</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${link('/practices', 'ספריית התרגולים', 'תרגולים קצרים לפי מה שצריך עכשיו: רוגע, שינה, קשב.')}
${link('/courses', 'קורסי מבוא', 'שיעור אחר שיעור, בקצב שלך. ההתקדמות נשמרת.')}
${link('/directory', 'אנשי מקצוע', 'מורים, מנחים ומטפלים בתחום המיינדפולנס.')}
${link('/account', 'האזור האישי', 'כאן נשמרים התרגולים והמאמרים שתבחרו לשמור.')}
</table>
<p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:#4a6e6a;">התוכן בפורטל אינו תחליף לייעוץ, אבחון או טיפול מקצועי.</p>
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #dbe5e1;font-size:13px;line-height:1.6;color:#4a6e6a;">
המייל נשלח פעם אחת, אחרי ההצטרפות לפורטל. לשאלות אפשר לכתוב ל-<a href="mailto:hello@educare.co.il" style="color:#2a7366;">hello@educare.co.il</a>.<br>
<a href="${SITE}" style="color:#2a7366;">mindfulness.educare.co.il</a>
</td></tr>
</table></td></tr></table>
</body></html>`;
}

Deno.serve(async (req) => {
  const headers = { ...cors(req), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers });

  const auth = req.headers.get('Authorization');
  if (!auth) return reply(401, { error: 'no auth' });

  const url = Deno.env.get('SUPABASE_URL')!;
  const admin = createClient(url, adminKey(), { auth: { persistSession: false } });
  const token = auth.replace(/^Bearer\s+/i, '');
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user?.email) return reply(401, { error: 'no user' });
  // רק אחרי אישור המייל (בכניסה עם Google המייל מאושר מראש)
  if (!user.email_confirmed_at) return reply(200, { sent: false, reason: 'not confirmed' });

  // סימון אטומי: רק קריאה אחת תצליח לעדכן שורה שעוד לא סומנה
  const { data: rows, error } = await admin
    .from('profiles')
    .update({ welcome_sent_at: new Date().toISOString() })
    .eq('id', user.id)
    .is('welcome_sent_at', null)
    .select('display_name');
  if (error) return reply(500, { error: 'db' });
  if (!rows?.length) return reply(200, { sent: false, reason: 'already sent' });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [user.email],
      subject: 'ברוכים הבאים לפורטל המיינדפולנס',
      html: html(greetName(rows[0].display_name, user.email)),
    }),
  });
  if (!res.ok) {
    // שליחה נכשלה: מבטלים את הסימון כדי לנסות שוב בכניסה הבאה
    await admin.from('profiles').update({ welcome_sent_at: null }).eq('id', user.id);
    return reply(502, { error: 'send failed' });
  }
  return reply(200, { sent: true });
});
