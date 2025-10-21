const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();

export interface DateFormatOptions extends Intl.DateTimeFormatOptions {
  locale?: string;
}

function getDateFormatter(options: DateFormatOptions = {}) {
  const { locale = 'en-US', ...formatOptions } = options;
  const key = JSON.stringify({ locale, ...formatOptions });
  const cached = dateFormatterCache.get(key);
  if (cached) {
    return cached;
  }

  const formatter = new Intl.DateTimeFormat(locale, Object.keys(formatOptions).length ? formatOptions : {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  dateFormatterCache.set(key, formatter);
  return formatter;
}

export function formatDate(value: string | number | Date, options?: DateFormatOptions): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const formatter = getDateFormatter(options);
  return formatter.format(date);
}

export function formatDateTime(value: string | number | Date, options?: DateFormatOptions): string {
  const formatter = getDateFormatter({
    hour: 'numeric',
    minute: '2-digit',
    ...options
  });

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return formatter.format(date);
}
