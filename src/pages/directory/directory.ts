export type Instructor = {
  id: string;
  profile_type: 'teacher' | 'therapist' | 'academic';
  name: string;
  photo_url: string | null;
  bio: string | null;
  credentials: string | null;
  training: string | null;
  specialties: string[];
  audiences: string[];
  city: string | null;
  online: boolean;
  contact_email: string | null;
  website_url: string | null;
  is_educare_affiliated: boolean;
};

export type Venue = {
  id: string;
  name: string;
  kind: 'clinic' | 'practice_space' | 'retreat_center';
  city: string | null;
  address: string | null;
  description: string | null;
  photos: string[];
  contact: string | null;
  website_url: string | null;
};

export const PROFILE_TYPES: Record<Instructor['profile_type'], string> = {
  teacher: 'מורה או מנחה',
  therapist: 'מטפל או מטפלת',
  academic: 'אקדמיה והכשרה',
};

export const VENUE_KINDS: Record<Venue['kind'], string> = {
  practice_space: 'מרחב תרגול',
  retreat_center: 'מרכז ריטריטים',
  clinic: 'קליניקה',
};

export const INSTRUCTOR_FIELDS =
  'id, profile_type, name, photo_url, bio, credentials, training, specialties, audiences, city, online, contact_email, website_url, is_educare_affiliated';
export const VENUE_FIELDS = 'id, name, kind, city, address, description, photos, contact, website_url';

// קריטריונים להצטרפות. טיוטה עד אישור הוועדה המקצועית: לשנות כאן בלבד.
export const CRITERIA: Record<Instructor['profile_type.'], string[]> = {
  teacher: ['סיום הכשרת מורים מוכרת במיינדפולנס (לדוגמה MBSR, MBCT או תוכנית חינוכית מובנית).', 'תרגול אישי מתמשך.'],
  therapist: ['רישיון או הסמכה במקצוע טיפולי.', 'הכשרה מתועדת במיינדפולנס.'],
  academic: ['שיוך למוסד אקדמי או פרסומים בתחום המיינדפולנס.'],
};
export const CRITERIA_COMMON = ['התחייבות לכללי האתיקה של הפורטל.', 'אישור הצוות לפני פרסום, וחידוש פעם בשנה.'];

// ערבוב קבוע לאורך הביקור, כדי שאף אחד לא יופיע תמיד ראשון
export function shuffle<T extends { id: string }>(rows: T[]): T[] {
  let seed = Number(sessionStorageGet('dir-seed'));
  if (!seed) {
    seed = Math.floor(Math.random() * 1e9) + 1;
    sessionStorageSet('dir-seed', String(seed));
  }
  const hash = (s: string) => {
    let h = seed;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 2654435761) >>> 0;
    return h;
  };
  return [...rows].sort((a, b) => hash(a.id) - hash(b.id));
}
function sessionStorageGet(k: string) {
  try { return sessionStorage.getItem(k); } catch { return null; }
}
function sessionStorageSet(k: string, v: string) {
  try { sessionStorage.setItem(k, v); } catch { /* ignore */ }
}

export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
