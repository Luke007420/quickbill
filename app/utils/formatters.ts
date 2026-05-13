import type { Currency, LineItem } from '../types/invoice';

export const currencySymbols: Record<Currency, string> = {
  NZD: 'NZ$',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AUD: 'A$',
};

export const parseNum = (val: string): number => {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
};

export const calcLineAmount = (qty: string, rate: string): number =>
  parseNum(qty) * parseNum(rate);

export const calcSubtotal = (items: LineItem[]): number =>
  items.reduce((sum, item) => sum + calcLineAmount(item.quantity, item.rate), 0);

export const formatCurrency = (amount: number, currency: Currency): string =>
  `${currencySymbols[currency]}${amount.toFixed(2)}`;

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-NZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const getToday = (): string => new Date().toISOString().split('T')[0];

export const getDueDateDefault = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
};

export const genId = (): string => Math.random().toString(36).slice(2, 11);
