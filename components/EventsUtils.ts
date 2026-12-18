// Types and pure helpers for the Events feed.
// Kept dependency-free (no react-native imports) so they're easy to unit test later.

export interface EventItem {
  id: number;
  title: string;
  date: string; // "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM"
  location: string;
  description: string;
  source_url: string;
}

const MONTHS_RU = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Builds a local Date from the event's date string without going through
 * Date's own ISO parsing (which treats "YYYY-MM-DD" as UTC midnight but
 * "YYYY-MM-DDTHH:MM" as local time — an inconsistency we want to avoid).
 */
function parseComponents(dateStr: string): {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  hasTime: boolean;
} {
  const [datePart, timePart] = dateStr.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  if (timePart) {
    const [hour, minute] = timePart.split(':').map(Number);
    return { year, month, day, hour, minute, hasTime: true };
  }
  return { year, month, day, hour: 0, minute: 0, hasTime: false };
}

/** The moment the event starts, used for ascending sort. */
export function getEventStart(event: EventItem): Date {
  const c = parseComponents(event.date);
  return new Date(c.year, c.month - 1, c.day, c.hour, c.minute, 0, 0);
}

/**
 * The moment the event should be considered "over". For date-only events
 * (no time-of-day in the source data) this is the end of that calendar day,
 * so a same-day event with no time still shows as upcoming until midnight.
 */
export function getEventEnd(event: EventItem): Date {
  const c = parseComponents(event.date);
  if (c.hasTime) {
    return new Date(c.year, c.month - 1, c.day, c.hour, c.minute, 0, 0);
  }
  return new Date(c.year, c.month - 1, c.day, 23, 59, 59, 999);
}

export function isUpcoming(event: EventItem, now: Date = new Date()): boolean {
  return getEventEnd(event).getTime() >= now.getTime();
}

/** Human-readable Russian date, e.g. "19 ноября 2026" or "19 ноября 2026, 19:00". */
export function formatEventDate(dateStr: string): string {
  const c = parseComponents(dateStr);
  const monthName = MONTHS_RU[c.month - 1] ?? '';
  const base = `${c.day} ${monthName} ${c.year}`;
  if (c.hasTime) {
    return `${base}, ${pad2(c.hour)}:${pad2(c.minute)}`;
  }
  return base;
}

/** Returns events that haven't passed yet, sorted by start date ascending. */
export function sortUpcoming(events: EventItem[], now: Date = new Date()): EventItem[] {
  return events
    .filter((e) => isUpcoming(e, now))
    .sort((a, b) => getEventStart(a).getTime() - getEventStart(b).getTime());
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}
