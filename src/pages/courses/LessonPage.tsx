import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { SITE_NAME } from '../../app/siteMap';
import { audioUrl, formatDuration } from '../../lib/practices';
import { renderBody } from '../../lib/text';
import { LESSON_FIELDS, loadCompleted, type Lesson } from './courses';
import '../practices/practices.css';
import '../knowledge/knowledge.css';
import './courses.css';

export default function LessonPage() {
  const { id: courseId, lessonId } = useParams();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<{ id: string; title: string } | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase.from('courses').select('id, title').eq('id', courseId!).maybeSingle().then(({ data }) => setCourse(data));
    supabase.from('lessons').select(LESSON_FIELDS).eq('course_id', courseId!).order('position').then(({ data }) => setLessons((data as Lesson[]) ?? []));
  }, [courseId]);

  const lesson = lessons?.find((l) => l.id === lessonId) ?? null;
  const idx = lessons && lesson ? lessons.indexOf(lesson) : -1;
  const prev = idx > 0 ? lessons![idx - 1] : null;
  const next = lessons && idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null;

  useEffect(() => {
    setSrc(null);
    if (lesson) {
      document.title = `${lesson.title} | ${course?.title ?? ''} | ${SITE_NAME}`;
      audioUrl(lesson.audio_path).then(setSrc);
    }
  }, [lesson, course]);

  useEffect(() => {
    loadCompleted(session?.user.id, (lessons ?? []).map((l) => l.id)).then(setDone);
  }, [session, lessons]);

  const isDone = lesson ? done.has(lesson.id) : false;

  const markDone = async () => {
    if (!session || !lesson) return;
    if (isDone) {
      await supabase.from('lesson_progress').delete().eq('user_id', session.user.id).eq('lesson_id', lesson.id);
      setDone((d) => { const n = new Set(d); n.delete(lesson.id); return n; });
      return;
    }
    await supabase.from('lesson_progress').upsert({ user_id: session.user.id, lesson_id: lesson.id });
    setDone((d) => new Set(d).add(lesson.id));
    if (next) navigate(`/courses/${courseId}/${next.id}`);
  };

  if (lessons === null) return <section className="container page"><p className="muted">טוען...</p></section>;
  if (!lesson) {
    return (
      <section className="container page">
        <h1>השיעור לא זמין</h1>
        <p>ייתכן שהשיעור הוסר, או שהוא פתוח רק למשתתפי הקורס.</p>
        <Link to={`/courses/${courseId}`} className="btn btn-primary">לעמוד הקורס</Link>
      </section>
    );
  }

  return (
    <article className="container page practice-page">
      <p><Link to={`/courses/${courseId}`}>{course?.title ?? 'לעמוד הקורס'}</Link></p>
      <p className="muted lesson-pos">שיעור <bdi>{idx + 1}</bdi> מתוך <bdi>{lessons.length}</bdi>{lesson.duration_sec ? `, ${formatDuration(lesson.duration_sec)}` : ''}</p>
      <h1>{lesson.title}</h1>

      {lesson.youtube_id && (
        <div className="video-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${lesson.youtube_id}?rel=0`}
            title={`סרטון: ${lesson.title}`}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}

      {lesson.audio_path && (
        <div className="player card">
          {src ? <audio controls preload="none" src={src} style={{ width: '100%' }}>הדפדפן שלכם לא תומך בהשמעת שמע.</audio> : <p className="muted" style={{ margin: 0 }}>טוען הקלטה...</p>}
        </div>
      )}

      {lesson.body && <div className="article-body">{renderBody(lesson.body)}</div>}

      <div className="lesson-done">
        {session ? (
          <button type="button" className={isDone ? 'btn btn-secondary' : 'btn btn-primary'} aria-pressed={isDone} onClick={markDone}>
            {isDone ? 'סומן כהושלם. ביטול הסימון' : next ? 'סיימתי, לשיעור הבא' : 'סיימתי את השיעור'}
          </button>
        ) : (
          <p className="muted">כדי לשמור את ההתקדמות, <Link to="/login">היכנסו לאתר</Link>.</p>
        )}
      </div>

      <nav className="lesson-nav" aria-label="ניווט בין שיעורים">
        {prev ? <Link to={`/courses/${courseId}/${prev.id}`} className="btn btn-secondary btn-sm">לשיעור הקודם</Link> : <span />}
        {next ? <Link to={`/courses/${courseId}/${next.id}`} className="btn btn-secondary btn-sm">לשיעור הבא</Link> : <Link to={`/courses/${courseId}`} className="btn btn-secondary btn-sm">חזרה לעמוד הקורס</Link>}
      </nav>
    </article>
  );
}
