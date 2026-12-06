import { toLatinDigits } from './pii';

const tehranClock = new Intl.DateTimeFormat('en-GB-u-ca-gregory-nu-latn', {
  timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit',
  hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
});

function tehranWallMinute(at: number): number {
  const fields = Object.fromEntries(tehranClock.formatToParts(new Date(at)).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(fields.year, fields.month - 1, fields.day, fields.hour, fields.minute);
}

/** The booking picker uses an ISO Gregorian date and a Tehran clock time. Never guess a start for ranges. */
export function expectedWebBookingStartAt(date: string, time: string): string | undefined {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toLatinDigits(date.trim()));
  const slot = /^(\d{2}):(\d{2})$/.exec(toLatinDigits(time.trim()));
  if (!day || !slot) return undefined;
  const [year, month, dayOfMonth] = day.slice(1).map(Number);
  const [hour, minute] = slot.slice(1).map(Number);
  if (year < 1900 || month < 1 || month > 12 || dayOfMonth < 1 || dayOfMonth > 31 || hour > 23 || minute > 59) return undefined;
  const wall = Date.UTC(year, month - 1, dayOfMonth, hour, minute);
  const calendarCheck = new Date(wall);
  if (calendarCheck.getUTCMonth() !== month - 1 || calendarCheck.getUTCDate() !== dayOfMonth) return undefined;
  let candidate = wall;
  for (let attempt = 0; attempt < 3; attempt++) {
    const actual = tehranWallMinute(candidate);
    if (actual === wall) return new Date(candidate).toISOString();
    if (!Number.isFinite(actual)) return undefined;
    candidate += wall - actual;
  }
  return undefined;
}
