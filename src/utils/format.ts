import type { Currency, Period } from '../types/budget';

export const PERIOD_LABELS: Record<Period, string> = {
  quincenal: 'Quincenal',
  mensual: 'Mensual',
  anual: 'Anual',
};

export const PERIOD_SHORT_LABELS: Record<Period, string> = {
  quincenal: 'qna',
  mensual: 'mes',
  anual: 'año',
};

export function formatMoney(
  amount: number,
  currency: Currency,
  options?: { compact?: boolean; decimals?: number },
): string {
  const decimals = options?.decimals ?? (options?.compact ? 0 : 2);
  const formatted = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    notation: options?.compact && Math.abs(amount) >= 1_000_000 ? 'compact' : 'standard',
  }).format(Number.isFinite(amount) ? amount : 0);

  return `${formatted} ${currency}`;
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

export function formatCompactNumber(amount: number, currency: Currency): string {
  const symbol = currency === 'USD' ? 'US$' : '$';
  if (Math.abs(amount) >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `${symbol}${(amount / 1_000).toFixed(amount % 1000 === 0 ? 0 : 1)}k`;
  }
  return `${symbol}${Math.round(amount)}`;
}
