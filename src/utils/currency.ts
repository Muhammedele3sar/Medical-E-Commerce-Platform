export type SupportedCurrency = 'LYD' | 'USD' | 'EUR';

export const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  LYD: 'د.ل',
  USD: '$',
  EUR: '€',
};

export const CURRENCY_NAMES: Record<SupportedCurrency, string> = {
  LYD: 'دينار ليبي',
  USD: 'دولار أمريكي',
  EUR: 'يورو أوروبي',
};

/**
 * Format amount according to selected currency and exchange rates
 */
export const formatPrice = (
  amountInLYD: number,
  targetCurrency: SupportedCurrency = 'LYD',
  rates: { usdRate: number; eurRate: number } = { usdRate: 4.85, eurRate: 5.25 }
): string => {
  if (isNaN(amountInLYD)) return `0 ${CURRENCY_SYMBOLS.LYD}`;

  if (targetCurrency === 'USD') {
    const usd = amountInLYD / (rates.usdRate || 4.85);
    return `$ ${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  if (targetCurrency === 'EUR') {
    const eur = amountInLYD / (rates.eurRate || 5.25);
    return `€ ${eur.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  return `${amountInLYD.toLocaleString('ar-LY', { maximumFractionDigits: 2 })} ${CURRENCY_SYMBOLS.LYD}`;
};
