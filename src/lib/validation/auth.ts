export interface FieldErrors {
  [field: string]: string;
}

export interface ValidationResult {
  valid: boolean;
  fields: FieldErrors;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

function isNonEmpty(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

export interface RegisterInput {
  name?: string;
  email?: string;
  password?: string;
}

export function validateRegister(input: RegisterInput): ValidationResult {
  const fields: FieldErrors = {};
  if (!isNonEmpty(input.name)) fields.name = 'Name is required.';
  if (!isNonEmpty(input.email)) {
    fields.email = 'Email is required.';
  } else if (!EMAIL_RE.test(input.email.trim())) {
    fields.email = 'Enter a valid email address.';
  }
  if (!isNonEmpty(input.password)) {
    fields.password = 'Password is required.';
  } else if (input.password.length < MIN_PASSWORD) {
    fields.password = `Use at least ${MIN_PASSWORD} characters.`;
  }
  return { valid: Object.keys(fields).length === 0, fields };
}

export interface LoginInput {
  email?: string;
  password?: string;
}

export function validateLogin(input: LoginInput): ValidationResult {
  const fields: FieldErrors = {};
  if (!isNonEmpty(input.email)) fields.email = 'Email is required.';
  if (!isNonEmpty(input.password)) fields.password = 'Password is required.';
  return { valid: Object.keys(fields).length === 0, fields };
}

export interface ChangePasswordInput {
  currentPassword?: string;
  newPassword?: string;
}

export function validateChangePassword(input: ChangePasswordInput): ValidationResult {
  const fields: FieldErrors = {};
  if (!isNonEmpty(input.currentPassword)) {
    fields.currentPassword = 'Enter your current password.';
  }
  if (!isNonEmpty(input.newPassword)) {
    fields.newPassword = 'Enter a new password.';
  } else if (input.newPassword.length < MIN_PASSWORD) {
    fields.newPassword = `Use at least ${MIN_PASSWORD} characters.`;
  } else if (input.currentPassword === input.newPassword) {
    fields.newPassword = 'Choose a password different from your current one.';
  }
  return { valid: Object.keys(fields).length === 0, fields };
}
