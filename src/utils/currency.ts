const formatterCache = new Map<string, Intl.NumberFormat>();

export interface CurrencyFormatOptions {
  locale?: string;
  currency?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

function getCurrencyFormatter({
  locale = 'en-US',
  currency = 'USD',
  minimumFractionDigits = 2,
  maximumFractionDigits = 2
}: CurrencyFormatOptions = {}) {
  const cacheKey = `${locale}|${currency}|${minimumFractionDigits}|${maximumFractionDigits}`;
  const cached = formatterCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits
  });

  formatterCache.set(cacheKey, formatter);
  return formatter;
}

export function formatCurrency(value: number, options?: CurrencyFormatOptions): string {
  const formatter = getCurrencyFormatter(options);
  return formatter.format(value);
}
