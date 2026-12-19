// A day is a local calendar label, never an instant. UTC is used only for Gregorian
// arithmetic and formatting, so a DST transition cannot move a selection.
export type DateSpan = { start: string; end: string };
export type TimeSpan = { start: string; end: string };
export type LocalDateTime = { date: string; time: string };
export type DateTimeSpan = { start: LocalDateTime; end: LocalDateTime };

// Padded civil values sort chronologically without applying a machine time zone.
export function localStamp(value: LocalDateTime) {
  return value.date + "T" + value.time;
}

export function validInterval({ start, end }: DateTimeSpan) {
  return isDay(start.date) && isDay(end.date) && isTime(start.time) && isTime(end.time)
    && localStamp(start) < localStamp(end);
}

// The end is exclusive. Back-to-back appointments never conflict.
export function overlaps(a: DateTimeSpan, b: DateTimeSpan) {
  return validInterval(a) && validInterval(b)
    && localStamp(a.start) < localStamp(b.end) && localStamp(b.start) < localStamp(a.end);
}

export function includesDay(interval: DateTimeSpan, day: string) {
  const { start, end } = interval;
  return validInterval(interval) && isDay(day)
    && start.date <= day && (day < end.date || (day === end.date && end.time !== "00:00"));
}

export type DayLimits = {
  min?: string;
  max?: string;
  unavailable?: (day: string) => boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function localDay(now = new Date()) {
  return [String(now.getFullYear()).padStart(4, "0"), pad(now.getMonth() + 1), pad(now.getDate())].join("-");
}

export function asUTC(day: string) {
  return new Date(day + "T12:00:00Z");
}

export function isDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day.startsWith("0000")) return false;
  const date = asUTC(day);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === day;
}

export function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function shiftTime(value: string, minutes: number) {
  const [h, m] = value.split(":").map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
}

export function shiftDays(day: string, amount: number) {
  const date = asUTC(day);
  date.setUTCDate(date.getUTCDate() + amount);
  if (date.getUTCFullYear() < 1) return "0001-01-01";
  if (date.getUTCFullYear() > 9999) return "9999-12-31";
  return date.toISOString().slice(0, 10);
}

export function monthStart(day: string) {
  return day.slice(0, 7) + "-01";
}

export function monthEnd(day: string) {
  const date = asUTC(day);
  date.setUTCMonth(date.getUTCMonth() + 1, 0);
  return date.toISOString().slice(0, 10);
}

export function shiftMonths(day: string, amount: number) {
  const date = asUTC(day);
  const target = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + amount, 1);
  if (date.getUTCFullYear() < 1) return "0001-01-01";
  if (date.getUTCFullYear() > 9999) return "9999-12-31";
  const last = monthEnd(date.toISOString().slice(0, 10));
  return monthStart(last).slice(0, 8) + pad(Math.min(target, Number(last.slice(8))));
}

export function weekStart(day: string, firstDay: number) {
  return shiftDays(day, -((asUTC(day).getUTCDay() - firstDay + 7) % 7));
}

export function monthRows(day: string, firstDay: number, fixed: boolean) {
  const first = monthStart(day);
  const offset = (asUTC(first).getUTCDay() - firstDay + 7) % 7;
  const length = Number(monthEnd(day).slice(8));
  return Array.from({ length: fixed ? 6 : Math.ceil((offset + length) / 7) }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => {
      const position = row * 7 + column - offset + 1;
      return position < 1 || position > length ? "" : first.slice(0, 8) + pad(position);
    }),
  );
}

export function clampDay(day: string, { min, max }: DayLimits) {
  if (min && day < min) return min;
  if (max && day > max) return max;
  return day;
}

export function available(day: string, limits: DayLimits) {
  return isDay(day) && day === clampDay(day, limits) && !limits.unavailable?.(day);
}

// Ranges include both endpoints. A blocked day inside a span invalidates it.
export function selectRange(value: DateSpan, day: string, limits: DayLimits): DateSpan | null {
  if (!available(day, limits)) return null;
  if (!value.start || value.end) return { start: day, end: "" };
  const [start, end] = [value.start, day].sort();
  if (!available(value.start, limits)) return null;
  if (limits.unavailable) {
    for (let cursor = start; cursor < end; cursor = shiftDays(cursor, 1)) {
      if (limits.unavailable(cursor)) return null;
    }
  }
  return { start, end };
}

export function formatDay(day: string, locale: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(asUTC(day));
}
