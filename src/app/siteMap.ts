// מפת האתר: נתיב, כותרת ותיאור לכל עמוד קבוע.
// משמשת את הניתוב, את הניווט, ובהמשך גם את יצירת העמודים הסטטיים לגוגל.
export type SitePage = {
  path: string;
  title: string;
  description: string;
  inNav?: boolean;
};

export const SITE_NAME = 'פורטל המיינדפולנס של Educare';

export const sitePages: SitePage[] = [
  { path: '/', title: 'דף הבית', description: 'תרגולים מונחים, ידע מבוסס מחקר ואנשי מקצוע בתחום הקשיבות והחמלה.' },
  { path: '/practices', title: 'תרגולים', description: 'ספריית תרגולי מיינדפולנס מונחים בשמע ובטקסט, לפי צורך, קהל ומשך.', inNav: true },
  { path: '/knowledge', title: 'ידע ומחקר', description: 'מאמרים, הסברים וסיכומי מחקר על מיינדפולנס, עם מקורות.', inNav: true },
  { path: '/courses', title: 'קורסים', description: 'קורסי מבוא חינמיים וקורסים מוקלטים בתחום המיינדפולנס.', inNav: true },
  { path: '/directory', title: 'אנשי מקצוע', description: 'אינדקס מורים, מנחים ומטפלים בתחום המיינדפולנס.', inNav: true },
  { path: '/directory/join', title: 'הצטרפות לאינדקס', description: 'הצטרפות לאינדקס אנשי המקצוע במיינדפולנס: קריטריונים וטופס בקשה.' },
  { path: '/directory/venues', title: 'מרחבים', description: 'מרחבי תרגול, מרכזי ריטריטים וקליניקות למיינדפולנס ברחבי הארץ.', inNav: true },
  { path: '/directory/venues/submit', title: 'הוספת מרחב', description: 'הוספת מרחב תרגול או מרכז ריטריטים לאינדקס.' },
  { path: '/events', title: 'לוח פעילות', description: 'קורסים, סדנאות, הכשרות וריטריטים.', inNav: true },
  { path: '/events/submit', title: 'פרסום פעילות', description: 'פרסום קורס, סדנה, הכשרה או ריטריט בלוח הפעילות של הפורטל.' },
  { path: '/magazine', title: 'מגזין', description: 'המגזין החודשי של פורטל המיינדפולנס.', inNav: true },
  { path: '/login', title: 'כניסה', description: 'כניסה לפורטל המיינדפולנס.' },
  { path: '/account', title: 'האזור האישי', description: 'התרגולים השמורים, ההתקדמות והמנוי שלך.' },
  { path: '/admin', title: 'ניהול', description: 'ממשק ניהול.' },
  { path: '/contact', title: 'צור קשר', description: 'יצירת קשר עם המרכז לחינוך קשוב ואכפתי.' },
  { path: '/legal/accessibility', title: 'הצהרת נגישות', description: 'הצהרת הנגישות של פורטל המיינדפולנס.' },
  { path: '/legal/privacy', title: 'מדיניות פרטיות', description: 'מדיניות הפרטיות של פורטל המיינדפולנס.' },
  { path: '/legal/terms', title: 'תנאי שימוש', description: 'תנאי השימוש בפורטל המיינדפולנס.' },
  { path: '/legal/purchase', title: 'תקנון רכישה וביטול', description: 'תקנון רכישה, ביטול והחזרים.' },
];

export const navPages = sitePages.filter((p) => p.inNav);
