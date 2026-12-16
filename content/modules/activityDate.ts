const formatters = new Map<string, Intl.DateTimeFormat>();

export function resolveActivityTimeZone(value: unknown, fallback = 'UTC') {
  if (typeof value !== 'string' || value.length > 100 || !/^[A-Za-z][A-Za-z0-9_+/-]*$/.test(value)) return fallback;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return value;
  } catch {
    return fallback;
  }
}

export function activityDateKey(date: Date, timeZone = 'UTC') {
  if (timeZone === 'UTC') return date.toISOString().slice(0, 10);
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en', {
      calendar: 'iso8601', numberingSystem: 'latn', timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    });
    formatters.set(timeZone, formatter);
  }
  const parts = Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function shiftActivityDate(key: string, days: number) {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return activityDateKey(date);
}

export function activeStreak(days: number, lastActiveDate: string | null, today: string) {
  return lastActiveDate === today || lastActiveDate === shiftActivityDate(today, -1) ? days : 0;
}
