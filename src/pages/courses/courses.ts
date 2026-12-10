import { supabase } from '../../lib/supabase';

export type Course = {
  id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  audiences: string[];
  level: string | null;
  price_type: 'free' | 'paid';
  price_ils: number | null;
  has_certificate: boolean;
  is_sample: boolean;
  is_dana: boolean;
  content_kind: 'course' | 'content';
  youtube_playlist_id: string | null;
};
export type Lesson = {
  id: string;
  course_id: string;
  position: number;
  title: string;
  body: string | null;
  audio_path: string | null;
  youtube_id: string | null;
  duration_sec: number | null;
  is_preview: boolean;
};

export const COURSE_FIELDS = 'id, title, description, cover_url, audiences, level, price_type, price_ils, has_certificate, is_sample, is_dana, youtube_playlist_id, content_kind';
export const LESSON_FIELDS = 'id, course_id, position, title, body, audio_path, youtube_id, duration_sec, is_preview';

export const DONATE_URL = 'https://www.educare.co.il/donate';

// השיעורים שהמשתמש סיים, מתוך רשימת שיעורים
export async function loadCompleted(userId: string | undefined, lessonIds: string[]): Promise<Set<string>> {
  if (!userId || lessonIds.length === 0) return new Set();
  const { data } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', userId).in('lesson_id', lessonIds);
  return new Set((data ?? []).map((r) => r.lesson_id as string));
}
