import type { ProfileUpdate } from '@/lib/db/userRepository';

export interface FieldErrors {
  [field: string]: string;
}

export interface ValidationResult {
  valid: boolean;
  fields: FieldErrors;
}

const PHONE_RE = /^[+]?[\d\s().-]{7,20}$/;
const POSTAL_RE = /^[A-Za-z0-9][A-Za-z0-9\s-]{1,11}$/;

/** Validates profile fields; only provided fields are checked. */
export function validateProfile(input: ProfileUpdate): ValidationResult {
  const fields: FieldErrors = {};

  if (input.name !== undefined && input.name.trim().length === 0) {
    fields.name = 'Name cannot be empty.';
  }
  if (input.phone !== undefined && input.phone.trim().length > 0 && !PHONE_RE.test(input.phone.trim())) {
    fields.phone = 'Enter a valid phone number.';
  }
  if (
    input.postalCode !== undefined &&
    input.postalCode.trim().length > 0 &&
    !POSTAL_RE.test(input.postalCode.trim())
  ) {
    fields.postalCode = 'Enter a valid postcode.';
  }

  return { valid: Object.keys(fields).length === 0, fields };
}
