import type { CurrencyCode } from '@/types';

export const CURRENCIES: {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  rateFromEur: number;
}[] = [
  { code: 'EUR', symbol: '€', label: 'EUR €', locale: 'en-IE', rateFromEur: 1 },
  { code: 'USD', symbol: '$', label: 'USD $', locale: 'en-US', rateFromEur: 1.09 },
  { code: 'GBP', symbol: '£', label: 'GBP £', locale: 'en-GB', rateFromEur: 0.85 },
];

/**
 * Convert EUR minor-unit cents to target currency minor-unit cents using integer math.
 */
export function convertCentsFromEur(eurCents: number, currency: CurrencyCode): number {
  const meta = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  // Round to nearest whole currency unit (00 cents) for clean luxury editorial pricing
  const wholeTarget = Math.round((eurCents / 100) * meta.rateFromEur);
  return wholeTarget * 100;
}

/**
 * Format integer minor-unit cents (EUR base) into target currency display string.
 */
export function formatCurrency(eurCents: number, currency: CurrencyCode = 'EUR'): string {
  const meta = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  const targetCents = convertCentsFromEur(eurCents, currency);
  const amount = targetCents / 100;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: targetCents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: targetCents % 100 === 0 ? 0 : 2,
  }).format(amount);
}
