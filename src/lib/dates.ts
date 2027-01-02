// Calendar dates for <input type="date">, in the visitor's own time zone.
//
// Not `toISOString().split('T')[0]`: that is the UTC date, which in Texas
// turns into tomorrow every evening after 7 PM (6 PM in winter).

/** YYYY-MM-DD for a Date, read in local time. */
export function localISODate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Today, e.g. the date a request was made. */
export const todayISO = () => localISODate(new Date());

/** What a person reads for a YYYY-MM-DD date: "Tuesday, January 5, 2027". */
export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

/** The same date without the weekday, for an invoice: "January 5, 2027". */
export const shortDate = (iso: string): string => longDate(iso).replace(/^[A-Za-z]+, /, '');

/** Today plus `days`, e.g. an invoice due date. */
export function daysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localISODate(d);
}

/** Tomorrow: the earliest day a call can be booked, since today's times may already have passed. */
export const firstBookableDay = () => daysFromToday(1);

/** The first weekday after today: the default for a booking request. */
export function nextBusinessDay(): string {
  const d = new Date();
  do d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6);
  return localISODate(d);
}

/**
 * What a visitor reads for a time slot: "9 to 10 AM CT", "3:30 to 4:30 PM CT".
 *
 * Only the label changes. The value sent to intake stays in the
 * "09:00 AM - 10:00 AM CT" form, because the live intake function checks
 * that exact shape and drops a slot it does not recognise.
 */
export function slotLabel(slot: string): string {
  const m = /^(\d{2}):(\d{2}) (AM|PM) - (\d{2}):(\d{2}) (AM|PM) ([A-Z]{2,4})$/.exec(slot);
  if (!m) return slot;
  const t = (h: string, min: string) => `${Number(h)}${min === '00' ? '' : `:${min}`}`;
  const start = t(m[1], m[2]), end = t(m[4], m[5]);
  return m[3] === m[6] ? `${start} to ${end} ${m[6]} ${m[7]}` : `${start} ${m[3]} to ${end} ${m[6]} ${m[7]}`;
}

/** The appointment times both booking forms offer, in Central time. */
export const TIME_SLOTS = [
  '09:00 AM - 10:00 AM CT',
  '10:00 AM - 11:00 AM CT',
  '01:00 PM - 02:00 PM CT',
  '03:30 PM - 04:30 PM CT',
  '05:00 PM - 06:00 PM CT',
];
