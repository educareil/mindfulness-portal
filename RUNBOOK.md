# ספר הפעלה: פורטל המיינדפולנס

מסמך למקרה שמשהו נשבר, או שמישהו אחר צריך לטפל באתר. כל פעולה כתובה צעד אחר צעד.

## איפה כל דבר נמצא

| רכיב | איפה | גישה |
|---|---|---|
| קוד האתר | GitHub, מאגר educareil/mindfulness-portal | חשבון educareil (מייל ראשי shami@, מייל גיבוי hello@) |
| מסד נתונים, משתמשים, קבצים | Supabase, ארגון Educare IL, פרויקט mindfulness-portal | shami@ ו-hello@ (שניהם Owner) |
| כניסה עם Google | Google Cloud, פרויקט mindfulness-portal | shami@ |
| האתר החי | https://mindfulness.educare.co.il | פתוח לכולם |
| אירוח האתר | Cloudflare, חשבון shami@educare.co.il, פרויקט Pages בשם mindfulness-portal | shami@ |
| רשומת הכתובת (CNAME) | Wix, דומיין educare.co.il: הרשומה mindfulness מפנה ל-mindfulness-portal.pages.dev | מנהל הדומיין ב-Wix |
| הכתובת הישנה | educareil.github.io/mindfulness-portal מעבירה לכתובת החדשה | GitHub Pages |

קודי השחזור של hello@ ושל חשבון GitHub שמורים אצל המנהלת האדמיניסטרטיבית ואצל המנכ"ל.

## האתר לא נטען

1. **בדיקת הבנייה האחרונה:** נכנסים ל-Cloudflare, Workers & Pages, הפרויקט mindfulness-portal, הלשונית Deployments.
2. **אם הבנייה האחרונה נכשלה:** לוחצים עליה ורואים את היומן. אפשר להחזיר גרסה קודמת בלחיצה: ליד בנייה קודמת שהצליחה, שלוש נקודות ואז "Rollback to this deployment".
3. **אם הכתובת לא נפתחת בכלל:** בודקים ב-Wix שרשומת ה-CNAME בשם mindfulness עדיין מפנה ל-mindfulness-portal.pages.dev, וב-Cloudflare, בלשונית Custom domains, שהכתובת במצב Active.
4. **תקלה כללית:** https://www.cloudflarestatus.com
5. **בדיקות הקוד** (בדיקות הרשאה ובנייה) עדיין רצות ב-GitHub: https://github.com/educareil/mindfulness-portal/actions

## אי אפשר להיכנס לאתר

1. **בדיקת מצב Supabase:** https://status.supabase.com
2. **בדיקה שהפרויקט לא מושהה:** בתוכנית החינמית, פרויקט שלא פעיל שבוע מושהה. נכנסים ל-https://supabase.com/dashboard/project/oalizowopklrgffkbqmf ואם מופיע כפתור Restore project, לוחצים עליו.
3. **כניסה עם Google לא עובדת למשתמש מסוים:** כל עוד מסך ההסכמה של Google במצב Testing, רק משתמשי בדיקה יכולים להיכנס. מוסיפים אותם ב-Google Cloud: חיפוש "Google Auth Platform", בחירת הפרויקט mindfulness-portal, ואז Audience > Test users.
4. **קישור הכניסה במייל לא מגיע:** בתוכנית החינמית Supabase שולח מעט מיילים בשעה. ממתינים שעה, או מחברים שירות מיילים (ראו "לפני ההשקה").

## החזרת גרסה קודמת

1. נכנסים לרשימת השינויים: https://github.com/educareil/mindfulness-portal/commits/main
2. מוצאים את השינוי האחרון שעבד, ולוחצים על המזהה שלו (שבעה תווים).
3. הדרך הפשוטה: מבקשים מ-Claude "תחזיר את המאגר לגרסה XXXXXXX" ומצרפים את המזהה. Claude יוצר שינוי שמבטל את מה שבא אחריה, והאתר מתפרסם מחדש אוטומטית.

## נתינת גישה ידנית לקורס (מלגה)

עד שיהיה כפתור בממשק הניהול:

1. נכנסים ל-SQL Editor: https://supabase.com/dashboard/project/oalizowopklrgffkbqmf/sql/new
2. מדביקים, ומחליפים את המייל ואת שם הקורס:

```
insert into course_access (user_id, course_id, source)
select u.id, c.id, 'scholarship'
from auth.users u, courses c
where u.email = 'student@example.com' and c.title = 'שם הקורס';
```

3. לוחצים Run.

## מינוי מנהל נוסף

1. המשתמש נכנס לאתר פעם אחת, כדי שייווצר לו חשבון.
2. ב-SQL Editor מריצים, עם המייל שלו:

```
update profiles set role = 'admin' where id = (select id from auth.users where email = 'name@educare.co.il');
```

## חסימת משתמש

```
update profiles set is_blocked = true where id = (select id from auth.users where email = 'name@example.com');
```

משתמש חסום יכול לקרוא, אבל לא לכתוב בפורום ולא להגיש תוכן.

## מפתח דלף

1. **המפתח הציבורי** (sb_publishable) לא סודי. הוא נמצא בכוונה בקובץ .env.production במאגר. לא צריך לעשות כלום.
2. **המפתח הסודי** (sb_secret) או סיסמת מסד הנתונים: נכנסים ל-https://supabase.com/dashboard/project/oalizowopklrgffkbqmf/settings/api-keys, יוצרים מפתח סודי חדש ומבטלים את הישן. את סיסמת מסד הנתונים מחליפים ב-Settings > Database.
3. **ה-Client secret של Google:** ב-Google Cloud, ב-Clients > mindfulness-portal-web, יוצרים secret חדש, מדביקים אותו ב-Supabase (Authentication > Sign In / Providers > Google) ומוחקים את הישן.

## גיבויים

- **בתוכנית החינמית אין גיבוי אוטומטי.** לפני ההשקה משדרגים את Supabase ל-Pro (גיבוי יומי לשבעה ימים).
- **מבנה מסד הנתונים** שמור במאגר, בתיקייה supabase/migrations. אפשר לבנות ממנו מסד ריק מחדש.

## בדיקות אוטומטיות

בכל שינוי רץ התהליך "בדיקות": בנייה, ובדיקות הרשאה מול מסד מקומי (supabase/tests/rls.sql). אם ריצה נכשלת עם FAIL, השינוי פותח גישה שלא צריך. לא ממזגים אותו.

## עדכוני גרסאות

Dependabot פותח פעם בשבוע בקשות שינוי לעדכון ספריות. אם בדיקות עוברות, ממזגים. אם נכשלות, משאירים ומבקשים מ-Claude לבדוק.

## לפני ההשקה

- שדרוג Supabase ל-Pro.
- חיבור שירות מיילים (Resend) לשליחת קישורי כניסה.
- פרסום מסך ההסכמה של Google (Publish app), אחרי השלמת הלוגו, הדומיין ועמודי הפרטיות והתנאים.

## מיילים

- **מיילי כניסה והרשמה:** נשלחים מ-Supabase דרך Resend (SMTP: smtp.resend.com, פורט 465, משתמש resend). השולח: noreply@mail.educare.co.il. התבניות שמורות ב-supabase/templates ומוזנות ידנית ב-Supabase, Authentication, Emails, Templates.
- **מייל ברוכים הבאים:** פונקציה בשם welcome-email (supabase/functions/welcome-email). האתר קורא לה אחרי כניסה ראשונה, והיא שולחת פעם אחת לכל משתמש, לפי העמודה welcome_sent_at בטבלת profiles. הסוד RESEND_API_KEY מוגדר ב-Edge Functions, Secrets. ההגדרה "Verify JWT with legacy secret" כבויה בכוונה: הפונקציה מאמתת את המשתמש בעצמה.
- **מייל לא מגיע:** בודקים ב-Resend, Logs (https://resend.com/emails), ואת יומן הפונקציה ב-Supabase, Edge Functions, welcome-email, Logs.
- **לשלוח שוב מייל ברוכים הבאים למשתמש:** ב-SQL Editor מאפסים לו את welcome_sent_at ל-null, והמייל יישלח בכניסה הבאה שלו.
