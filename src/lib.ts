import { CurrencyCode, StoreData } from './types';

export const CURRENCIES: Record<CurrencyCode, { label: string; symbol: string }> = {
  LYD: { label: 'د.ل', symbol: 'د.ل' },
  SAR: { label: 'ر.س', symbol: 'ر.س' },
  AED: { label: 'د.إ', symbol: 'د.إ' },
  EGP: { label: 'ج.م', symbol: 'ج.م' },
  USD: { label: '$', symbol: '$' },
};

export function formatPrice(amount: number, currency: CurrencyCode): string {
  const sym = CURRENCIES[currency]?.symbol ?? currency;
  const n = amount % 1 === 0 ? String(amount) : amount.toFixed(2);
  return `${n} ${sym}`;
}

const PAD = (n: number) => String(n).padStart(2, '0');

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${PAD(d.getMonth() + 1)}-${PAD(d.getDate())}`;
}

export function isStoryLive(createdAt: string): boolean {
  const age = Date.now() - new Date(createdAt + 'T00:00:00').getTime();
  return age >= 0 && age < 24 * 60 * 60 * 1000;
}

export function waLink(whatsapp: string, text: string): string {
  let num = whatsapp.replace(/[^0-9]/g, '');
  if (num.startsWith('00')) num = num.slice(2);
  if (num.startsWith('0')) num = '218' + num.slice(1);
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}
