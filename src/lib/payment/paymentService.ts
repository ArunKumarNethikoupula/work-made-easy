import type { PaymentMethod, PaymentStatus } from '@/lib/types';
import { SLOT_BLOCKING_FEE } from './constants';

export interface CardInput {
  number: string;
  expiry: string; // MM/YY
  cvv: string;
  name: string;
}

export interface CardFieldErrors {
  [field: string]: string;
}

export interface CardValidationResult {
  valid: boolean;
  fields: CardFieldErrors;
  last4?: string;
}

/** Luhn checksum for card numbers. */
export function luhnValid(digits: string): boolean {
  const clean = digits.replace(/\s+/g, '');
  if (!/^\d{12,19}$/.test(clean)) return false;
  let sum = 0;
  let dbl = false;
  for (let i = clean.length - 1; i >= 0; i--) {
    let d = clean.charCodeAt(i) - 48;
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function expiryValid(expiry: string): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  // Last day of the expiry month.
  const end = new Date(year, month, 0, 23, 59, 59);
  return end.getTime() >= Date.now();
}

/**
 * Validates card input format only (no real charge). Never stores/returns the
 * full PAN or CVV — only a masked last-4 on success.
 */
export function validateCard(card: Partial<CardInput> | undefined): CardValidationResult {
  const fields: CardFieldErrors = {};
  const number = (card?.number ?? '').replace(/\s+/g, '');
  const expiry = card?.expiry ?? '';
  const cvv = card?.cvv ?? '';
  const name = card?.name ?? '';

  if (!luhnValid(number)) fields['card.number'] = 'Enter a valid card number.';
  if (!expiryValid(expiry)) fields['card.expiry'] = 'Enter a valid future expiry (MM/YY).';
  if (!/^\d{3,4}$/.test(cvv)) fields['card.cvv'] = 'Enter a valid CVV.';
  if (!name.trim()) fields['card.name'] = 'Enter the name on the card.';

  const valid = Object.keys(fields).length === 0;
  return { valid, fields, last4: valid ? number.slice(-4) : undefined };
}

export interface ChargeResult {
  paymentMethod: PaymentMethod;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
  cardLast4?: string;
}

/**
 * Simulates a charge. Amounts are computed server-side from `totalAmount`:
 * - card: full amount "paid" → paymentStatus "paid".
 * - cod: only the £5 slot-blocking fee "paid" up front → "partially_paid".
 * Always succeeds for well-formed input (format is validated by the caller).
 */
export function simulateCharge(
  method: PaymentMethod,
  totalAmount: number,
  last4?: string,
): ChargeResult {
  if (method === 'cod') {
    const amountPaid = Math.min(SLOT_BLOCKING_FEE, totalAmount);
    return {
      paymentMethod: 'cod',
      totalAmount,
      amountPaid,
      balanceDue: Math.max(0, totalAmount - amountPaid),
      paymentStatus: 'partially_paid',
      cardLast4: last4,
    };
  }
  return {
    paymentMethod: 'card',
    totalAmount,
    amountPaid: totalAmount,
    balanceDue: 0,
    paymentStatus: 'paid',
    cardLast4: last4,
  };
}
