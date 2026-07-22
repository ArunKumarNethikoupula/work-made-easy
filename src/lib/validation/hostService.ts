import { getServiceById } from '@/lib/mock/services';

export interface FieldErrors {
  [field: string]: string;
}

export interface ValidationResult {
  valid: boolean;
  fields: FieldErrors;
}

export interface HostServiceInput {
  serviceId?: string;
  price?: number;
}

/** Validates a host offering: known service + positive price. */
export function validateHostService(input: HostServiceInput): ValidationResult {
  const fields: FieldErrors = {};

  if (!input.serviceId || !getServiceById(input.serviceId)) {
    fields.serviceId = 'Choose a valid service.';
  }
  if (typeof input.price !== 'number' || Number.isNaN(input.price) || input.price <= 0) {
    fields.price = 'Enter a price greater than 0.';
  }

  return { valid: Object.keys(fields).length === 0, fields };
}

/** Validates a price-only update (edit). */
export function validatePrice(price: unknown): ValidationResult {
  const fields: FieldErrors = {};
  if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
    fields.price = 'Enter a price greater than 0.';
  }
  return { valid: Object.keys(fields).length === 0, fields };
}
