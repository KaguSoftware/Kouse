/**
 * Exact money. Amounts are whole numbers in the currency's smallest unit (kuruş, cents), never decimals.
 * Amounts in different currencies are never added together.
 */
export type Money = { readonly amount: number; readonly currency: string };

// Currencies that don't have two decimal places.
const DECIMALS: Record<string, number> = {
  BIF: 0, CLP: 0, DJF: 0, GNF: 0, ISK: 0, JPY: 0, KMF: 0, KRW: 0, PYG: 0, RWF: 0, UGX: 0, VND: 0, VUV: 0, XAF: 0, XOF: 0, XPF: 0,
  BHD: 3, IQD: 3, JOD: 3, KWD: 3, LYD: 3, OMR: 3, TND: 3,
};

export function decimalsOf(currency: string) {
  return DECIMALS[currency] ?? 2;
}

export function money(amount: number, currency: string): Money {
  if (!Number.isSafeInteger(amount)) throw new RangeError('Money must be a whole number in the smallest unit');
  if (!/^[A-Z]{3}$/.test(currency)) throw new RangeError('Currency must be a three-letter code');
  return { amount, currency };
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new RangeError('Cannot add two different currencies');
  return money(a.amount + b.amount, a.currency);
}

/** One total per currency, in the order the currencies first appear. */
export function totalsByCurrency(items: readonly Money[]): Money[] {
  const totals = new Map<string, Money>();
  for (const item of items) {
    const sum = totals.get(item.currency);
    totals.set(item.currency, sum ? addMoney(sum, item) : item);
  }
  return [...totals.values()];
}

/** For display only. Never read a number back out of the result. */
export function formatMoney({ amount, currency }: Money, language: string) {
  const decimals = decimalsOf(currency);
  return new Intl.NumberFormat(language, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount / 10 ** decimals);
}

/**
 * Reads what someone typed, such as "1.250,50" in Turkish or "1,250.50" in English.
 * Returns null when it isn't clearly an amount, so the form can ask again instead of guessing.
 */
export function parseMoney(input: string, currency: string, language: string): Money | null {
  const [group, decimal] = language.startsWith('tr') ? ['.', ','] : [',', '.'];
  const [whole = '', fraction = '', ...rest] = input.replace(/\s/g, '').split(decimal);
  const decimals = decimalsOf(currency);
  if (rest.length > 0 || fraction.length > decimals || !/^\d*$/.test(fraction)) return null;

  const groups = whole.split(group);
  const isGrouped = groups.length > 1;
  const validGroups = groups.every((part, i) => (i === 0 ? /^\d{1,3}$/ : /^\d{3}$/).test(part));
  if (isGrouped ? !validGroups : !/^\d+$/.test(whole)) return null;

  const amount = Number(groups.join('') + fraction.padEnd(decimals, '0'));
  return Number.isSafeInteger(amount) ? money(amount, currency) : null;
}
