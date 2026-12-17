export function todayIso(): string { return new Date().toISOString().slice(0, 10); }
export function formatDate(date: string): string { return new Intl.DateTimeFormat("pl-PL", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`)); }

export function formatBookingTime(value: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("pl-PL", { timeZone, hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function formatBookingRange(startsAt: string, endsAt: string, timeZone?: string): string {
  return `${formatBookingTime(startsAt, timeZone)}–${formatBookingTime(endsAt, timeZone)}`;
}

/** Day and hours in the given time zone, e.g. "18 gru, 10:00–11:00". */
export function formatBookingTerm(startsAt: string, endsAt: string, timeZone: string): string {
  const day = new Intl.DateTimeFormat("pl-PL", { timeZone, day: "numeric", month: "short" }).format(new Date(startsAt));
  return `${day}, ${formatBookingRange(startsAt, endsAt, timeZone)}`;
}

export function toOfficeDate(value: string | Date, officeTimeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: officeTimeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}
