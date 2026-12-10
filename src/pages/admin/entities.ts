// הגדרת הישויות שאפשר לערוך בממשק הניהול. טופס העריכה נבנה מכאן.
export type Option = { value: string; label: string };

export type Field =
  | { name: string; label: string; type: 'text' | 'textarea' | 'url' | 'email'; required?: boolean; help?: string }
  | { name: string; label: string; type: 'number'; required?: boolean; help?: string }
  | { name: string; label: string; type: 'boolean'; help?: string }
  | { name: string; label: string; type: 'select'; options: Option[]; required?: boolean; help?: string }
  | { name: string; label: string; type: 'codes'; table: 'audiences' | 'needs' | 'age_ranges'; help?: string }
  | { name: string; label: string; type: 'code'; table: 'practice_categories'; help?: string }
  | { name: string; label: string; type: 'tags'; help?: string }
  | { name: string; label: string; type: 'datetime' | 'date'; required?: boolean; help?: string }
  | { name: string; label: string; type: 'audio'; help?: string }
  | { name: string; label: string; type: 'ref'; table: 'instructors' | 'venues'; help?: string };

export type Entity = {
  table: string;
  label: string;
  singular: string;
  titleField: string;
  statusOptions: Option[];
  defaults: Record<string, unknown>;
  fields: Field[];
};

const publish: Option[] = [
  { value: 'draft', label: 'טיוטה' },
  { value: 'published', label: 'מפורסם' },
];
const review: Option[] = [
  { value: 'pending', label: 'ממתין לאישור' },
  { value: 'approved', label: 'מאושר' },
  { value: 'rejected', label: 'נדחה' },
];

export const entities: Entity[] = [
  {
    table: 'practices',
    label: 'תרגולים',
    singular: 'תרגול',
    titleField: 'title',
    statusOptions: publish,
    defaults: { status: 'draft', needs: [], audiences: [], age_ranges: [] },
    fields: [
      { name: 'title', label: 'שם התרגול', type: 'text', required: true },
      { name: 'intro', label: 'פתיח קצר', type: 'textarea' },
      { name: 'body', label: 'הטקסט המלא של התרגול', type: 'textarea' },
      { name: 'category', label: 'סוג תרגול', type: 'code', table: 'practice_categories' },
      { name: 'needs', label: 'צורך', type: 'codes', table: 'needs' },
      { name: 'audiences', label: 'קהל', type: 'codes', table: 'audiences' },
      { name: 'age_ranges', label: 'גיל', type: 'codes', table: 'age_ranges' },
      { name: 'level', label: 'רמה', type: 'select', options: [
        { value: 'beginner', label: 'מתחילים' }, { value: 'intermediate', label: 'ביניים' }, { value: 'advanced', label: 'מתקדמים' },
      ] },
      { name: 'duration_sec', label: 'משך בשניות', type: 'number', help: 'לדוגמה: 300 לחמש דקות.' },
      { name: 'guide_name', label: 'שם המנחה', type: 'text' },
      { name: 'audio_path', label: 'קובץ שמע', type: 'audio', help: 'MP3 או M4A. בתרגול "למנויים בלבד" מסמנים את התיבה לפני ההעלאה, והקובץ נשמר באחסון סגור.' },
      { name: 'is_featured', label: 'תרגול היום', type: 'boolean' },
      { name: 'is_premium', label: 'למנויים בלבד', type: 'boolean' },
      { name: 'is_sample', label: 'תוכן לדוגמה', type: 'boolean' },
    ],
  },
  {
    table: 'articles',
    label: 'מאמרים',
    singular: 'מאמר',
    titleField: 'title',
    statusOptions: publish,
    defaults: { status: 'draft', kind: 'article', audiences: [] },
    fields: [
      { name: 'title', label: 'כותרת', type: 'text', required: true },
      { name: 'kind', label: 'סוג', type: 'select', required: true, options: [
        { value: 'article', label: 'מאמר' }, { value: 'academic', label: 'חומר אקדמי' }, { value: 'research_summary', label: 'סיכום מחקר' },
      ] },
      { name: 'summary', label: 'תקציר', type: 'textarea' },
      { name: 'body', label: 'גוף המאמר', type: 'textarea', help: 'שורה ריקה בין פסקאות. כותרת ביניים: שורה שמתחילה ב-## ורווח. רשימה: שורות שמתחילות במקף ורווח.' },
      { name: 'author_name', label: 'כותב', type: 'text' },
      { name: 'audiences', label: 'קהל', type: 'codes', table: 'audiences' },
      { name: 'source_name', label: 'שם המקור', type: 'text' },
      { name: 'source_url', label: 'קישור למקור', type: 'url', help: 'חובה בסיכום מחקר.' },
      { name: 'source_year', label: 'שנת פרסום המקור', type: 'number', help: 'חובה בסיכום מחקר.' },
      { name: 'is_sample', label: 'תוכן לדוגמה', type: 'boolean' },
    ],
  },
  {
    table: 'courses',
    label: 'קורסים',
    singular: 'קורס',
    titleField: 'title',
    statusOptions: publish,
    defaults: { status: 'draft', price_type: 'free', audiences: [] },
    fields: [
      { name: 'title', label: 'שם הקורס', type: 'text', required: true },
      { name: 'description', label: 'תיאור', type: 'textarea', help: 'שורה ריקה בין פסקאות. כותרת ביניים: שורה שמתחילה ב-## ורווח.' },
      { name: 'cover_url', label: 'קישור לתמונת שער', type: 'url' },
      { name: 'level', label: 'רמה', type: 'select', options: [
        { value: 'beginner', label: 'מתחילים' }, { value: 'intermediate', label: 'ביניים' }, { value: 'advanced', label: 'מתקדמים' },
      ] },
      { name: 'audiences', label: 'קהל', type: 'codes', table: 'audiences' },
      { name: 'price_type', label: 'סוג', type: 'select', required: true, options: [
        { value: 'free', label: 'חינמי' }, { value: 'paid', label: 'בתשלום' },
      ] },
      { name: 'price_ils', label: 'מחיר מלא בש"ח', type: 'number' },
      { name: 'member_price_ils', label: 'מחיר למנויים בש"ח', type: 'number' },
      { name: 'content_kind', label: 'מיקום בדף הקורסים', type: 'select', required: true, options: [
        { value: 'course', label: 'קורס (חלק עליון)' },
        { value: 'content', label: 'תוכן נוסף: כנס, פודקאסט, הקלטות (חלק תחתון)' },
      ] },
      { name: 'is_dana', label: 'קורס בדאנה', type: 'boolean', help: 'צפייה פתוחה לכולם, עם הזמנה לתרומה לפי בחירה.' },
      { name: 'youtube_playlist_id', label: 'מזהה פלייליסט ביוטיוב', type: 'text', help: 'לא חובה. לתיעוד בלבד.' },
      { name: 'has_certificate', label: 'תעודה בסיום', type: 'boolean', help: 'הפקת תעודות תיבנה בשלב הקורסים בתשלום. בינתיים מוצגת הודעת סיום.' },
      { name: 'is_sample', label: 'תוכן לדוגמה', type: 'boolean' },
    ],
  },
  {
    table: 'instructors',
    label: 'אנשי מקצוע',
    singular: 'איש מקצוע',
    titleField: 'name',
    statusOptions: review,
    defaults: { status: 'pending', profile_type: 'teacher', specialties: [], audiences: [] },
    fields: [
      { name: 'name', label: 'שם', type: 'text', required: true },
      { name: 'profile_type', label: 'סוג פרופיל', type: 'select', required: true, options: [
        { value: 'teacher', label: 'מורה או מנחה' }, { value: 'therapist', label: 'מטפל' }, { value: 'academic', label: 'אקדמיה והכשרה' },
      ] },
      { name: 'bio', label: 'תיאור מקצועי', type: 'textarea' },
      { name: 'training', label: 'הכשרה במיינדפולנס', type: 'textarea' },
      { name: 'credentials', label: 'השכלה, רישיון או הסמכה', type: 'textarea' },
      { name: 'photo_url', label: 'קישור לתמונה', type: 'url' },
      { name: 'specialties', label: 'תחומי התמחות', type: 'tags', help: 'מופרדים בפסיקים.' },
      { name: 'audiences', label: 'קהלי יעד', type: 'codes', table: 'audiences' },
      { name: 'city', label: 'עיר', type: 'text' },
      { name: 'online', label: 'מפגשים מקוונים', type: 'boolean' },
      { name: 'contact_email', label: 'מייל ליצירת קשר', type: 'email' },
      { name: 'website_url', label: 'אתר', type: 'url' },
      { name: 'is_educare_affiliated', label: 'קשור ל-Educare (יסומן בפרופיל)', type: 'boolean' },
      { name: 'renewal_due', label: 'מועד חידוש', type: 'date', help: 'מתמלא אוטומטית לשנה מיום האישור.' },
      { name: 'ethics_accepted_at', label: 'הצהרת אתיקה נחתמה', type: 'datetime', help: 'ממולא בהגשה העצמית.' },
    ],
  },
  {
    table: 'events',
    label: 'אירועים',
    singular: 'אירוע',
    titleField: 'title',
    statusOptions: review,
    defaults: { status: 'pending', kind: 'workshop', audiences: [], time_known: true },
    fields: [
      { name: 'title', label: 'שם האירוע', type: 'text', required: true },
      { name: 'kind', label: 'סוג', type: 'select', required: true, options: [
        { value: 'course', label: 'קורס' }, { value: 'workshop', label: 'סדנה' }, { value: 'training', label: 'הכשרה' },
        { value: 'retreat', label: 'ריטריט' }, { value: 'conference', label: 'כנס' },
      ] },
      { name: 'description', label: 'תיאור', type: 'textarea' },
      { name: 'starts_at', label: 'מתחיל', type: 'datetime', required: true },
      { name: 'ends_at', label: 'מסתיים', type: 'datetime' },
      { name: 'is_online', label: 'מקוון', type: 'boolean' },
      { name: 'city', label: 'עיר', type: 'text', help: 'באירוע פרונטלי.' },
      { name: 'venue_id', label: 'מרחב מהאינדקס', type: 'ref', table: 'venues', help: 'לא חובה. רק מרחבים מאושרים מופיעים.' },
      { name: 'instructor_id', label: 'מנחה מהאינדקס', type: 'ref', table: 'instructors', help: 'לא חובה. רק אנשי מקצוע מאושרים מופיעים.' },
      { name: 'host_name', label: 'שם המנחה (טקסט חופשי)', type: 'text', help: 'כשהמנחה לא באינדקס.' },
      { name: 'organizer_name', label: 'ארגון מארגן', type: 'text' },
      { name: 'method', label: 'שיטה', type: 'text', help: 'לדוגמה: MBSR, MBCT, ריטריט שתיקה.' },
      { name: 'schedule_text', label: 'מועד המפגשים', type: 'text', help: 'לדוגמה: רביעי 18:00-20:30.' },
      { name: 'time_known', label: 'שעת ההתחלה ידועה', type: 'boolean', help: 'כשלא מסומן, באתר יוצג רק התאריך.' },
      { name: 'source_name', label: 'מקור המידע', type: 'text', help: 'כשהפעילות נאספה ממקור ציבורי. מוצג באתר.' },
      { name: 'price_text', label: 'מחיר', type: 'text', help: 'טקסט חופשי, לדוגמה: 450 ש"ח.' },
      { name: 'registration_url', label: 'קישור להרשמה', type: 'url' },
      { name: 'audiences', label: 'קהל', type: 'codes', table: 'audiences' },
      { name: 'is_educare', label: 'אירוע של Educare', type: 'boolean' },
      { name: 'submitter_contact', label: 'פרטי קשר של המגיש', type: 'text', help: 'לא מוצג באתר.' },
    ],
  },
  {
    table: 'venues',
    label: 'מרחבים',
    singular: 'מרחב',
    titleField: 'name',
    statusOptions: review,
    defaults: { status: 'pending', kind: 'practice_space', photos: [] },
    fields: [
      { name: 'name', label: 'שם', type: 'text', required: true },
      { name: 'kind', label: 'סוג', type: 'select', required: true, options: [
        { value: 'clinic', label: 'קליניקה' }, { value: 'practice_space', label: 'מרחב תרגול' }, { value: 'retreat_center', label: 'מרכז ריטריט' },
      ] },
      { name: 'city', label: 'עיר', type: 'text' },
      { name: 'address', label: 'כתובת', type: 'text' },
      { name: 'description', label: 'תיאור', type: 'textarea' },
      { name: 'contact', label: 'פרטי קשר', type: 'text' },
      { name: 'website_url', label: 'אתר', type: 'url' },
    ],
  },
  {
    table: 'jobs',
    label: 'משרות',
    singular: 'משרה',
    titleField: 'title',
    statusOptions: review,
    defaults: { status: 'pending' },
    fields: [
      { name: 'title', label: 'שם המשרה', type: 'text', required: true },
      { name: 'org_name', label: 'ארגון', type: 'text', required: true },
      { name: 'description', label: 'תיאור', type: 'textarea' },
      { name: 'city', label: 'עיר', type: 'text' },
      { name: 'contact_email', label: 'מייל ליצירת קשר', type: 'email', required: true },
      { name: 'expires_at', label: 'בתוקף עד', type: 'date', required: true },
    ],
  },
];

export const entityByTable = (t: string | undefined) => entities.find((e) => e.table === t);
