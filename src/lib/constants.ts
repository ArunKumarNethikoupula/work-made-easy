// 24/7 booking availability — fixed 2-hour slots covering the full day.
// See spec.md FR-005.
export const TIME_SLOTS: string[] = Array.from({ length: 12 }, (_, i) => {
  const start = i * 2;
  const end = (i * 2 + 2) % 24;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(start)}:00-${pad(end)}:00`;
});

export function isValidTimeSlot(slot: string): boolean {
  return TIME_SLOTS.includes(slot);
}

export const CURRENCY_SYMBOL = '£';

export function formatPrice(amount: number, unit?: string): string {
  const value = `${CURRENCY_SYMBOL}${amount.toLocaleString('en-GB')}`;
  return unit ? `${value} ${unit}` : value;
}
