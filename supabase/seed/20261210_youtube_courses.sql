-- קורסים מיוטיוב: סרטון יוטיוב בשיעור, וקורס "בדאנה" (צפייה פתוחה, תרומה לפי בחירה)
alter table public.lessons add column if not exists youtube_id text;
alter table public.lessons drop constraint if exists lessons_youtube_id_format;
alter table public.lessons add constraint lessons_youtube_id_format check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$');
alter table public.courses add column if not exists is_dana boolean not null default false;
alter table public.courses add column if not exists youtube_playlist_id text;

with c as (
  insert into public.courses (title, description, level, audiences, price_type, is_dana, youtube_playlist_id, status)
  select 'שבילי המיינדפולנס', 'סדרה של 15 פרקים קצרים על מיינדפולנס בחיי היומיום. כל פרק עוסק בנושא אחר, כמו התמודדות עם כאב, טבע, זוגיות והורות, ומסתיים בתרגיל שמע מונחה.

אפשר לצפות לפי הסדר או לבחור פרק לפי הנושא שמעניין אתכם.', 'beginner', array['all','beginners']::text[], 'free', false, 'PLooZisp7z2adHCtshXFy5ljJ8BNfFDxV1', 'published'
  where not exists (select 1 from public.courses where youtube_playlist_id = 'PLooZisp7z2adHCtshXFy5ljJ8BNfFDxV1')
  returning id
)
insert into public.lessons (course_id, position, title, youtube_id, duration_sec)
select c.id, v.pos, v.title, v.vid, v.dur from c, (values
(1,'פרק 1 מיינדפולנס בחיי היומיום – תרגיל שמע מיינדפולנס בסיסי','V0FNDfOzJ_Q',569),(2,'פרק 2 מתחת לאבק – לחשוף את התודעה הערה – תרגיל שמע שמחת הקשב היציב','9cPT76xnzjw',658),(3,'פרק 3 להשתחרר בגוף ראשון – התשתית הגופנית של תרגול הערות – תרגיל שמע תשומת לב לפעילות גופנית יומיומי','DrWRBre7klM',191),(4,'פרק 4 מולטיטסקינג כהפרעת קשב קולקטיבית – תרגיל שמע הליכה קשובה','9ajpgHfy5F0',548),(5,'פרק 5 להתמודד עם כאב כרוני – תרגיל שמע לנשום לגוף הכאוב','lzDhFPvBtgo',581),(6,'פרק 6 טבע ומיינדפולנס ככוחות מרפאים – תרגיל שמע לפגוש את הלילה','6EWb_EiKcVc',318),(7,'פרק 7 מיינדפולנס והתמסרות – תרגיל שמע הרהור בהתמסרות','C1n_RpINp6U',694),(8,'פרק 8 להקשיב לקריאת המשמעות על משמעות בחיים וקשיבות – תרגיל שמע התבוננות – מה משמעותי עבורי','_o8j7czkZOg',null),(9,'פרק 9 לתרגל בסמלים – תרגיל שמע הבונזאי','j1_T35Q_7I8',null),(10,'פרק 10 להחזיק בזנבו של הנמר האתיקה של המיינדפולנס – תרגיל שמע להיות אקרובט מיומן','OSxBM9EMcNM',null),(11,'פרק 11 קשיבות וחמלה בזוגיות – תרגיל שמע מפגש עם הרגשות הכועסים שלי בזוג','ujTD_xeoStg',null),(12,'פרק 12 מיינדפולנס לילדים בגיל הרך – תרגיל שמע העץ הענקי','zq4MorPGiMc',null),(13,'פרק 13 הורות קשובה וחומלת – תרגיל שמע ילדי ואני','nYYJ9KMpj4Q',null),(14,'פרק 14 מיינדפולנס והורות במפגש עם אתגר – תרגיל שמע התבוננות בילדנו','HgYIRJeh_UM',null),(15,'פרק 15 מסיפורים מגבילים לתודעה צלולה – תרגיל שמע לשים לב לסיפור כרגע','dq33ls6d-Xo',null)
) as v(pos, title, vid, dur);

with c as (
  insert into public.courses (title, description, level, audiences, price_type, is_dana, youtube_playlist_id, status)
  select 'בקשיבות: כתב העת לפסיכותרפיה מבוססת מיינדפולנס', 'סרטונים שמבוססים על מאמרים מגיליונות 1 עד 8 של כתב העת "בקשיבות", שמוציאה Educare. הנושאים כוללים חמלה בטיפול, מוות ואבל, טבע, בית וחופש, ומפגש בין הדהרמה לפסיכותרפיה.

הסרטונים מיועדים בעיקר לאנשי טיפול ולמתרגלים ותיקים, אבל פתוחים לכולם.', null, array['therapists','experienced']::text[], 'free', false, 'PLooZisp7z2acawnSEeEaHIF_9e37y9Dsh', 'published'
  where not exists (select 1 from public.courses where youtube_playlist_id = 'PLooZisp7z2acawnSEeEaHIF_9e37y9Dsh')
  returning id
)
insert into public.lessons (course_id, position, title, youtube_id, duration_sec)
select c.id, v.pos, v.title, v.vid, v.dur from c, (values
(1,'ללא זיכרון ותשוקה: על חשיבותה של הקשבה - ד"ר יקיר קריצ''מן · גליון 1','GjANIfhAEXA',397),(2,'אתיקה והתערבויות מבוססות מיינדפולנס · גליון 1','KB2sK8iKVOg',509),(3,'הרגשות העוכרים - מהספר: "נזירים מדברים" - ד"ר נטע דביר · גליון 1','m-0jQpI6eEc',469),(4,'כחוויית סזורה רפלקציה אישית על השבה עצמית - ד"ר איריס גרוס כהן · גליון 1','W6hiXurAPWI',301),(5,'הסטודיו הפתוח ככלי ליצירת חמלה - איתן גילור מילר · גליון 1','GCTv0ArQL9w',526),(6,'מילים מרפאות תבנית טיפולית למכתב חומל - אודי גולדשטיין · גליון 1','ghk1wgRV-E4',343),(7,'יוצרות חמלה - ד"ר נטע רם-ולסוב, ד"ר דינה פריד · גליון 1','-5e7m5oaLzw',276),(8,'להתקרב לאיום בשביל לצאת לחופשי - אודי גולדשטיין, רונן קובלסקי, עמית שירת, גבו וייס · גליון 2','R1DzU7Gs5qM',388),(9,'חולה סרטן ומלווה מתרגלים יחד שחרור בצל המוות - רני לוי · גליון 2','BRxTtzkcJKY',459),(10,'הגשמת חופש באמצעות מיפוי גוף בשיטת קול.בי - ד"ר עצמאות פרלשטיין · גליון 2','X3U9_wl6iJ0',456),(11,'מה בין חופש לדרקונים · גליון 2','wikWlS1Gy_k',308),(12,'מנפרדות לאחדות בדרך המנעד המחומש של היחס לעצמי - שנטם דוד זוהר · גליון 2','x-8Y9qys9zE',601),(13,'הרהורים על נשים וחופש בדרך הבודהיסטית - גיתית שריקי · גליון 2','LvzGj9GneNs',429),(14,'בין לוינס לבודהיזם: מחשבות ראשוניות - ד"ר אלדד שידלובסקי · גליון 2','4CaDAp8l7EM',423),(15,'אידיאלים ללא אידיאליזם אוטופיזם בודהיסטי - אסף סטי אל-בר · גליון 2','z2NPSlO25AU',395),(16,'סונולודג׳: אלבום חדש של איל תלמודי · גליון 2','D68RY1VIDO8',376),(17,'צמצום החופש במציאות הישראלית העכשווית · גליון 2','WqZD27JTI1Y',398),(18,'דיאלוג של תובנה: כשתרגול מדיטציה עובר מהמרחב האישי לבינאישי, ד"ר אסף פדרמן וד"ר נטע רם-ולסוב','tDe8mQoBr3Q',3273),(19,'מיינדפולנס בחופשת לידה - גילי דים זלצר · גליון 3','qWgptaQfhA0',380),(20,'לעמוד במרווחים ולנוע ביניהם - ד"ר שמרית תלרז כהן · גליון 3','pa9i9FZS3ik',315),(21,'טיפול ממוקד חמלה בגישת גבו וייס - גבו וייס · גליון 3','1hWwqHBr0Rk',584),(22,'מנהיגות פסיכולוגית והחץ השני - פרופ'' יוסי לוי בלז וטלי הלמן מור · גליון 3','JRAjvB1URRw',417),(23,'נידפים ברוח: רוחות העולם - תמר נהרי · גליון 3','mdKQ9Cx7Ew8',441),(24,'על טבע, קשיבות ותרנגולות: שיחה עם לילה קמחי וד"ר איריס ג.כהן · גליון 4','KJqoTYxSdjk',2881),(25,'טבע ומיינדפולנס כגשרים להגמשת הצורה - אסי שורק · גליון 4','qHrRvrQemgU',1199),(26,'צבעים טבעיים מיינדפולנס, התמרה וטיפול - דיקלה יובל · גליון 4','h-XGD5SJxOc',1138),(27,'ארבעת יסודות הצמיחה מתוך השבר - רביד בוגר · גליון 4','Zp-y6f50nQQ',1093),(28,'כסערה המעמיקה את שורשי העץ - ד"ר אורי הראל · גליון 4','-V8thlaSErI',1262),(29,'מחזוריות של עץ: מסע חינוכי ואישי דרך עונות השנה - אביגיל טורנאו · גליון 4','4g6osHfH_cE',962),(30,'איכויות החמלה בטיפול ממוקד חמלה ופיתוח העצמי החומל - גבו וייס · גליון 4','67zBFGW8wLA',692),(31,'לפגוש, לרפא, לשחרר - ד"ר אסף קידר · גליון 4','pyr6iibEYio',712),(32,'איחוי תודעתי לקשיבות אקולוגית - ד"ר מלי נבו · גליון 4','nQD6wErgEBU',null),(33,'ארבעה שיעורים בפרידה ובמוות כפי שלימדו אותי סבי וסבתי האפגנים · גליון 5','7JPBIMVwwPQ',null),(34,'מאיה לאוב ורות בן אשר מדברות על מוות, מיינדפולנס ופסיכותרפיה · גליון 5','89fmhnjHnRc',null),(35,'"אֶבֶל קשיב" (Mindful Grief) ו"משמעות קשיבה" - עדי ליליאור · גליון 5','QB-GDbHsFm0',null),(36,'גלריה: מפגש עם המוות - ד"ר דינה פריד ואיתן גילור מילר · גליון 5','2NGKgRfMTdc',null),(37,'רגע של יופי: האפשרות השלישית, התבוננות נוכחת, תיאוריה ותרגול · גליון 5','tBeLX7Zp5fk',null),(38,'קפה מוות: המסע של עמיה ליבליך מסקרנות לשינוי חברתי · גליון 5','0ixUfrt9Kzs',null),(39,'קבלת עזרה מישויות חומלות פנימיות - גבו וייס · גליון 5','u-lUiMoRgLs',null),(40,'מפגש עם סופיות בתמיכה של מיינדפולנס - איזבל מיקל לינדנמן · גליון 5','YWBNTFr0TpI',null),(41,'מסה אישית: ליווי רוחני של חולה סופנית - אביגיל גרץ · גליון 5','6Go2pXxU_0c',null),(42,'בין ביון למיינדפולנס: נוכחות המטפל בשדה הקשר · גליון 6','jmvpnAXcUqc',null),(43,'כשהעולם נכנס לחדר: על קליניקה בזמן מציאות מתערערת · גליון 6','Pv3B0K0KBvU',null),(44,'מיינדפולנס ומניעת אובדנות - ד"ר שירי דניאלס · גליון 6','wuY0uZgMqgs',null),(45,'בדידות, התבודדות ולבדיות - ד"ר תור גונן · גליון 6','QUXUKZpbS0Y',null),(46,'בין דוקהה לטראומה: דיאלוג בין הדהרמה לטיפול הורה ילד · גליון 6','pDgUJCMPsGk',null),(47,'"רועה ושור": עשר מגילות ופסוקי שירה · גליון 6','9rATXbNwq8E',null),(48,'מבט בודהיסטי על גנטיקה, זהות וקשר · גליון 6','zaKbR74wnq0',null),(49,'מיינדפולנס בדיאלוג: מסורת וחידוש · גליון 6','TLWlfiiGSyA',null),(50,'על הקשבה עמוקה מתוך הספר "עלי דקל ריחניים" מאת תיך נאת האן · גליון 6','5E42-r1W0LM',null),(51,'כמה הרהורים על בית - לילה קמחי · גליון 7','n7qeZwe1h6o',null),(52,'מיינדפולנס בגוף ראשון ובגוף שלישי: פתיחה לפינת מחקר - איל שרמן · גליון 7','Llf3yFMHk7g',null),(53,'הייתה מלחמה ואולי עוד תהיה - רני לוי · גליון 7','SUhRYk_EPCI',null),(54,'שלא תדעו עוד צער - אלון ישראלי · גליון 7','dAa7iHmTJAk',null),(55,'הבית בראי המיינדפולנס - שרית זלצר · גליון 7','vHpVFz6W9kg',null),(56,'הבית הקבוע והמשתנה - פרופ'' יוסי לוי בלז, ד"ר יעל שובל צוקרמן · גליון 7','Aj4X1x1D0YE',null),(57,'לעשות מהנפילה צעד של מחול - ד"ר אריאל עזרא · גליון 8','FSNi_YAgYOA',null),(58,'הקבוצה כהר - אודי גולדשטיין · גליון 8','Y5P6Jd8sJVA',null),(59,'פינת המחקר: השלם גדול מסכום חלקיו - איל שרמן · גליון 8','YBQ4-T-092M',null),(60,'שילוב הגישה המוטיבציונית ומיינדפולנס בהתמכרויות - דוד לב · גליון 8','tOsbCngEe2o',null),(61,'כן לגוף של עכשיו! תרגול נוכחות דרך שפת ''גילה'': שיחה בין גלית ליס לד"ר איריס ג.כהן · גליון 8','Jm4Us5-xa4E',null),(62,'דהרמה, קשיבות ומיומנויות DBT - דניאל לוי וינטראוב, דולב אבני · גליון 8','oDYSAwhzo-I',null),(63,'מודל שלושת המערכות לוויסות רגשי של ה-CFT: מערכת האיום - גבו וייס · גליון 8','BaOw_Dy1Jzc',null),(64,'גם מהבוץ הזה יפרח לוטוס - ד"ר איריס גרוס כהן · גליון 8','iiWh-_w-UIM',null),(65,'על החלמה וקשיבות במפגש האנושי במסגרות סל שיקום','LaBSYtxwQMo',null)
) as v(pos, title, vid, dur);

with c as (
  insert into public.courses (title, description, level, audiences, price_type, is_dana, youtube_playlist_id, status)
  select 'חמלה בפעולה: כנס החינוך הישראלי לחמלה וסובלנות', 'הקלטות מכנס החינוך הישראלי לחמלה וסובלנות. בכנס: ברכת נשיא המדינה, הרצאה של פרופ'' ריצ''רד דייווידסון על רגשות והתנהגות חברתית, הרצאות של ד"ר ריקרדו טרש וד"ר רוני ברגר, פאנל נשות חינוך ושיחה עם פרופ'' עמיה ליבליך על צמיחה פוסט-טראומטית.

בסוף הרשימה יש גם הקלטה של הכנס המלא.', null, array['educators','researchers']::text[], 'free', false, 'PLooZisp7z2afKvFzdAKahVPK_ixgX-O7X', 'published'
  where not exists (select 1 from public.courses where youtube_playlist_id = 'PLooZisp7z2afKvFzdAKahVPK_ixgX-O7X')
  returning id
)
insert into public.lessons (course_id, position, title, youtube_id, duration_sec)
select c.id, v.pos, v.title, v.vid, v.dur from c, (values
(1,'חלק א'': מילות פתיחה, ברכת נשיא המדינה יצחק הרצוג ותרגול פתיחה','CGoZBe2wO5U',1317),(2,'חלק ב'': הרצאתו של פרופ'' ריצ''רד דייווידסון על רגשות והתנהגות חברתית','Rei_1UfCNh0',3364),(3,'חלק ג'': ד"ר ריקרדו טרש, חמלה בהתהוות: מפגש בין המחקר למציאות','APL69vvJnzg',794),(4,'חלק ד'': ד"ר ריקרדו טרש מארח פאנל נשות חינוך על חמלה בחינוך','KHCAJ28jdFY',1040),(5,'חלק ה'': ענת קליין, יו"ר עמותת הידידים, במילות השראה ותודה','y872wZNEXQc',354),(6,'חלק ו'': מתי ליבליך עם פרופ'' עמיה ליבליך על צמיחה פוסט-טראומטית','QQ5SUsmN6zE',1686),(7,'חלק ז'': ד"ר רוני ברגר על כוחן של מערכות לטפח התנהגות פרו-חברתית','FHVeKT-DQA0',2570),(8,'הכנס המלא','LSDnoP-5Ok8',11389)
) as v(pos, title, vid, dur);

with c as (
  insert into public.courses (title, description, level, audiences, price_type, is_dana, youtube_playlist_id, status)
  select 'לחצות לגדה השנייה', 'קורס מקוון בן שישה מפגשים בהנחיית מייקל שוומברגר, חגית הרמון ומתי ליבליך. כל מפגש נמשך כשעה וחצי, ומשלב תרגול ולימוד.', null, array['all','experienced']::text[], 'free', true, 'PLooZisp7z2adfWZTFLuwBUQyYcvz2M57X', 'published'
  where not exists (select 1 from public.courses where youtube_playlist_id = 'PLooZisp7z2adfWZTFLuwBUQyYcvz2M57X')
  returning id
)
insert into public.lessons (course_id, position, title, youtube_id, duration_sec)
select c.id, v.pos, v.title, v.vid, v.dur from c, (values
(1,'מפגש 1 בהנחיית מייקל שוומברגר','tRdRhD7Wtbs',5583),(2,'מפגש 2 בהנחיית מייקל שוומברגר','3IN9AzrrbWo',4716),(3,'מפגש 3 בהנחיית חגית הרמון','IYm_R35ub7Q',5713),(4,'מפגש 4 בהנחיית חגית הרמון','FTsnks5TS0M',5728),(5,'מפגש 5 בהנחיית מתי ליבליך','DLBlSe2zYAE',5343),(6,'מפגש 6 בהנחיית מתי ליבליך','KD1VH_v_MEM',6308)
) as v(pos, title, vid, dur);

with c as (
  insert into public.courses (title, description, level, audiences, price_type, is_dana, youtube_playlist_id, status)
  select 'אופק בתקופות מאתגרות', 'סדרה של שבעה מפגשי תרגול ולימוד לתקופות מאתגרות. כל מפגש בהנחיית מורה אחר: ד"ר נעמה אושרי, מתי ליבליך, קרן ארבל, לילה קמחי, אסף פדרמן, גבו וייס ופרופ'' יוסי לוי בלז.', null, array['all']::text[], 'free', true, 'PLooZisp7z2aeg_YGxwLwDAIr_EN3PBzGv', 'published'
  where not exists (select 1 from public.courses where youtube_playlist_id = 'PLooZisp7z2aeg_YGxwLwDAIr_EN3PBzGv')
  returning id
)
insert into public.lessons (course_id, position, title, youtube_id, duration_sec)
select c.id, v.pos, v.title, v.vid, v.dur from c, (values
(1,'מפגש ראשון בהנחיית ד"ר נעמה אושרי','0nwlPxgetpU',4800),(2,'מפגש שני בהנחיית מתי ליבליך','lUdQWTCcu0c',4809),(3,'מפגש שלישי בהנחיית קרן ארבל','fKHWcCwsQWA',4345),(4,'מפגש רביעי בהנחיית לילה קמחי','N7ITtt55k50',5118),(5,'מפגש חמישי בהנחיית אסף פדרמן','OInd24hhCMw',4547),(6,'מפגש שישי בהנחיית גבו וייס','aOlKAhZz4aM',4270),(7,'מפגש שביעי בהנחיית פרופ'' יוסי לוי בלז ומתי ליבליך','zGlmSAbji-Q',4367)
) as v(pos, title, vid, dur);

with c as (
  insert into public.courses (title, description, level, audiences, price_type, is_dana, youtube_playlist_id, status)
  select 'קורס חמלה עצמית', 'קורס בסרטונים קצרים על חמלה עצמית: מה היא, מה המחקר מלמד עליה, מאיפה היא באה, אילו התנגדויות היא מעוררת ואיך מתרגלים אותה. לאורך הקורס יש גם תרגילים קצרים.', 'beginner', array['all','beginners']::text[], 'free', true, 'PLooZisp7z2ad6FFB9XQeBwV0D7D1mKen5', 'published'
  where not exists (select 1 from public.courses where youtube_playlist_id = 'PLooZisp7z2ad6FFB9XQeBwV0D7D1mKen5')
  returning id
)
insert into public.lessons (course_id, position, title, youtube_id, duration_sec)
select c.id, v.pos, v.title, v.vid, v.dur from c, (values
(1,'איך ללמוד ולהרוויח מהקורס','cfRPvcQ4Mn0',218),(2,'תועלות החמלה העצמית והמחקר בנושא','w-ooBTvPoW8',147),(3,'חמלה עצמית וכיצד היא עוזרת לנו','23j8rr4joc8',77),(4,'חמלה עצמית וכיצד היא עוזרת לנו, חלק ב','6YGatQ-EpY4',107),(5,'השורשים הבודהיסטיים של חמלה עצמית','0C6RO67E2wQ',286),(6,'אימון מנטלי','tiI5Dk0R6I4',277),(7,'תרגיל: איזה יחס ניתן','AM1_5AClMxQ',34),(8,'חמלה עצמית בפסיכולוגיה המערבית','mjQmN8-e_iI',73),(9,'ציר הרשת האנושית הגדולה','leUI5WJkopI',140),(10,'ציר המרחק והאיזון: מיינדפולנס מול הזדהות יתר','RApqgLrIYGI',163),(11,'ההתנגדויות שמעלה בנו חמלה עצמית','-RV9cX_PXEw',76),(12,'תרגיל: מקום בטוח','7-WIB272WJI',21),(13,'החששות הנפוצים בכל אחד מכיווני החמלה','TFUP4Hqm-ZM',268),(14,'מסקנות המחקר בנוגע לחששות','lgqo8kjtZdw',53),(15,'חמלה עצמית ביחס לערך עצמי, ריכוז בעצמנו וביקורת','XL21rYqvRKc',241),(16,'היכרות עם המוח המורכב','Nt3cTju9sXc',196),(17,'היבטים אבולוציוניים בבסיס הקשיים שלנו','scrnfMNdlVk',188),(18,'שלוש המערכות של המוטיבציה','9C77KJwWhrA',321),(19,'איך עוברים למערכת ההרגעה','V_X7GhqwJ2c',153),(20,'מביקורת לתיקון עצמי חומל','X-PAl1WfkUc',250),(21,'במבט קדימה','5VAXXJqCnQc',110),(22,'תרגול לילדים','d8JTAo9ETIk',203)
) as v(pos, title, vid, dur);
