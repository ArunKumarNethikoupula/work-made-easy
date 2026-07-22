import type { User, SafeUser, UserRole } from '@/lib/types';

export interface NewUser {
  role: UserRole;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
}

export interface ProfileUpdate {
  name?: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
}

/** Strip the password hash from a stored user for safe client exposure. */
export function toSafeUser(user: User): SafeUser {
  const { passwordHash: _passwordHash, createdAt: _createdAt, ...safe } = user;
  return safe;
}

/**
 * Persistence boundary for users. Swappable (Access primary, JSON fallback).
 * Email uniqueness is enforced by the implementation.
 */
export interface UserRepository {
  init(): Promise<void>;
  findByEmail(email: string): Promise<User | null>;
  findById(userId: number): Promise<User | null>;
  createUser(user: NewUser): Promise<User>;
  updateProfile(userId: number, update: ProfileUpdate): Promise<User>;
  updatePassword(userId: number, passwordHash: string): Promise<void>;
}
