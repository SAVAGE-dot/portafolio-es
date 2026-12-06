const monthPattern = /^(\d{4})-(\d{2})$/;

export function formatMonth(isoMonth: string, locale: string): string {
  const match = monthPattern.exec(isoMonth);
  if (!match) {
    throw new Error(`Invalid month value: ${isoMonth}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);

  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}
