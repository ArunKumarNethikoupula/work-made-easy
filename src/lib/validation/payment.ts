import type { PaymentMethod } from '@/lib/types';

export interface FieldErrors {
  [field: string]: string;
}

export interface PaymentValidationResult {
  valid: boolean;
  fields: FieldErrors;
}

const METHODS: PaymentMethod[] = ['card', 'cod'];

/** Validates the payment method selection (card details are validated separately). */
export function validatePaymentMethod(method: unknown): PaymentValidationResult {
  const fields: FieldErrors = {};
  if (typeof method !== 'string' || !METHODS.includes(method as PaymentMethod)) {
    fields.paymentMethod = 'Choose a payment method.';
  }
  return { valid: Object.keys(fields).length === 0, fields };
}
