export type EventRow = {
  id: string;
  kind: 'course' | 'workshop' | 'training' | 'retreat' | 'conference';
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  price_text: string | null;
  registration_url: string | null;
  audiences: string[];
  is_educare: boolean;
  city: string | null;
  is_online: boolean;
  instructors: { id: string; name: string } | null;
  venues: { id: string; name: string; city: string | null; address: string | null } | null;
  host_name: string | null;
  organizer_name: string | null;
  schedule_text: string | null;
  time_known: boolean;
  method: string | null;
  source_name: string | null;
};

export const EVENT_KINDS: Record<EventRow['kind'], string> = {
  course: 'קורס',
  workshop: 'סדנה',
  training: 'הכשרה',
  retreat: 'ריטריט',
  conference: 'כנס',
};

export const EVENT_FIELDS =
  'id, kind, title, description, starts_at, ends_at, price_text, registration_url, audiences, is_educare, city, is_online, instructors(id, name), venues(id, name, city, address), host_name, organizer_name, schedule_text, time_known, method, source_name';

const TZ = 'Asia/Jerusalem';
export const fmtDay = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
export const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
export const fmtMonth = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { timeZone: TZ, month: 'long', year: 'numeric' }).format(new Date(iso));
export const dayKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso));

// כשהשעה לא ידועה (time_known=false) מציגים רק תאריכים
export function fmtRange(e: Pick<EventRow, 'starts_at' | 'ends_at'> & { time_known?: boolean }) {
  const timed = e.time_known !== false;
  const start = timed ? `${fmtDay(e.starts_at)}, ${fmtTime(e.starts_at)}` : fmtDay(e.starts_at);
  if (!e.ends_at) return start;
  if (dayKey(e.ends_at) === dayKey(e.starts_at)) return timed ? `${start} עד ${fmtTime(e.ends_at)}` : start;
  return timed ? `${start} עד ${fmtDay(e.ends_at)}, ${fmtTime(e.ends_at)}` : `${start} עד ${fmtDay(e.ends_at)}`;
}

export const eventHost = (e: EventRow) => e.instructors?.name ?? e.host_name ?? null;

export const eventCity = (e: EventRow) => e.city || e.venues?.city || null;
export const eventPlace = (e: EventRow) => (e.is_online ? 'מקוון' : eventCity(e) ?? '');

// קישור להוספה ליומן גוגל
export function googleCalendarUrl(e: EventRow, pageUrl: string) {
  const z = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  // שעה לא ידועה: אירוע של יום שלם (תאריך הסיום ביומן גוגל הוא היום שאחרי)
  const allDay = (iso: string, plus = 0) => dayKey(new Date(new Date(iso).getTime() + plus * 86400000).toISOString()).replace(/-/g, '');
  const end = e.ends_at ?? new Date(new Date(e.starts_at).getTime() + 2 * 3600 * 1000).toISOString();
  const dates = e.time_known === false
    ? `${allDay(e.starts_at)}/${allDay(e.ends_at ?? e.starts_at, 1)}`
    : `${z(e.starts_at)}/${z(end)}`;
  const where = e.is_online ? 'מקוון' : [e.venues?.name, e.venues?.address, eventCity(e)].filter(Boolean).join(', ');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates,
    details: `${e.description ?? ''}\n\n${pageUrl}`.trim(),
    location: where,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
