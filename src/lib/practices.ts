import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export type Practice = {
  id: string;
  title: string;
  intro: string | null;
  body: string | null;
  audio_path: string | null;
  duration_sec: number | null;
  category: string | null;
  needs: string[];
  audiences: string[];
  age_ranges: string[];
  level: 'beginner' | 'intermediate' | 'advanced' | null;
  guide_name: string | null;
  is_premium: boolean;
  is_featured: boolean;
  is_sample: boolean;
  published_at: string | null;
};

export type Code = { slug: string; label: string };
export type CodeTables = {
  audiences: Code[];
  needs: Code[];
  age_ranges: Code[];
  practice_categories: Code[];
};

export const LEVELS: Record<string, string> = { beginner: 'מתחילים', intermediate: 'ביניים', advanced: 'מתקדמים' };

export const PRACTICE_FIELDS =
  'id, title, intro, body, audio_path, duration_sec, category, needs, audiences, age_ranges, level, guide_name, is_premium, is_featured, is_sample, published_at';

// טבלאות הקוד, נטענות פעם אחת לכל ביקור
let codesPromise: Promise<CodeTables> | null = null;
export function loadCodes(): Promise<CodeTables> {
  if (!codesPromise) {
    const tables = ['audiences', 'needs', 'age_ranges', 'practice_categories'] as const;
    codesPromise = Promise.all(
      tables.map((t) => supabase.from(t).select('slug, label').order('position').then(({ data }) => (data ?? []) as Code[])),
    ).then(([audiences, needs, age_ranges, practice_categories]) => ({ audiences, needs, age_ranges, practice_categories }));
  }
  return codesPromise;
}

export function useCodes() {
  const [codes, setCodes] = useState<CodeTables | null>(null);
  useEffect(() => {
    loadCodes().then(setCodes);
  }, []);
  return codes;
}

export const labelOf = (list: Code[] | undefined, slug: string | null) => list?.find((c) => c.slug === slug)?.label ?? slug ?? '';

export function formatDuration(sec: number | null) {
  if (!sec) return '';
  const min = Math.round(sec / 60);
  return min < 1 ? 'פחות מדקה' : min === 1 ? 'דקה' : `${min} דקות`;
}

// audio_path נשמר כ-"<bucket>/<file>". דלי ציבורי: קישור קבוע. דלי פרימיום: קישור חתום לשעה (רק מנוי או מנהל יקבל).
export async function audioUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const [bucket, ...rest] = path.split('/');
  const file = rest.join('/');
  if (bucket === 'premium-audio') {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(file, 3600);
    return error ? null : data.signedUrl;
  }
  return supabase.storage.from(bucket).getPublicUrl(file).data.publicUrl;
}
