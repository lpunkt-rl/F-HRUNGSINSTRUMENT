const decimal = new Intl.NumberFormat("de-CH", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const whole = new Intl.NumberFormat("de-CH", {
  maximumFractionDigits: 0,
});

const currency = new Intl.NumberFormat("de-CH", {
  style: "currency",
  currency: "CHF",
  maximumFractionDigits: 0,
});

const shortDate = new Intl.DateTimeFormat("de-CH", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const longDate = new Intl.DateTimeFormat("de-CH", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTime = new Intl.DateTimeFormat("de-CH", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function toDate(value: string): Date {
  return new Date(value.length === 10 ? `${value}T12:00:00` : value);
}

export function n1(value: number): string {
  return decimal.format(value);
}

export function n0(value: number): string {
  return whole.format(value);
}

export function pct(value: number): string {
  return `${whole.format(value)} %`;
}

export function chf(value: number): string {
  return currency.format(value);
}

export function dateShort(value: string): string {
  return shortDate.format(toDate(value));
}

export function dateLong(value: string): string {
  return longDate.format(toDate(value));
}

export function dateStamp(value: string): string {
  return dateTime.format(toDate(value));
}

export function todayISO(): string {
  return new Date().toISOString();
}

export function plural(
  count: number,
  singular: string,
  pluralForm: string,
): string {
  return count === 1 ? singular : pluralForm;
}
