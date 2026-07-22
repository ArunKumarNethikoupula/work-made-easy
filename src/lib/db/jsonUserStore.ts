import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { User } from '@/lib/types';
import type { NewUser, ProfileUpdate, UserRepository } from './userRepository';

/**
 * JSON-file user store used when Microsoft Access is not configured/available.
 * Enforces unique (case-insensitive) email. Same interface as the Access store.
 */
export class JsonUserRepository implements UserRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(process.cwd(), 'src', 'data', 'users.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]', 'utf8');
    }
  }

  private async readAll(): Promise<User[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const users = JSON.parse(raw) as User[];
      // Legacy rows created before roles default to 'customer'.
      return users.map((u) => ({ ...u, role: u.role ?? 'customer' }));
    } catch {
      return [];
    }
  }

  private async writeAll(users: User[]): Promise<void> {
    await fs.writeFile(this.filePath, JSON.stringify(users, null, 2), 'utf8');
  }

  async findByEmail(email: string): Promise<User | null> {
    const all = await this.readAll();
    const lower = email.toLowerCase();
    return all.find((u) => u.email.toLowerCase() === lower) ?? null;
  }

  async findById(userId: number): Promise<User | null> {
    const all = await this.readAll();
    return all.find((u) => u.userId === userId) ?? null;
  }

  async createUser(user: NewUser): Promise<User> {
    await this.init();
    const all = await this.readAll();
    if (all.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
      throw new Error('EMAIL_TAKEN');
    }
    const userId = all.reduce((max, u) => Math.max(max, u.userId), 100) + 1;
    const record: User = {
      userId,
      role: user.role,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      phone: user.phone,
      addressLine: user.addressLine,
      city: user.city,
      postalCode: user.postalCode,
      createdAt: new Date().toISOString(),
    };
    all.push(record);
    await this.writeAll(all);
    return record;
  }

  async updateProfile(userId: number, update: ProfileUpdate): Promise<User> {
    const all = await this.readAll();
    const idx = all.findIndex((u) => u.userId === userId);
    if (idx === -1) throw new Error('USER_NOT_FOUND');
    const current = all[idx];
    all[idx] = {
      ...current,
      name: update.name ?? current.name,
      phone: update.phone ?? current.phone,
      addressLine: update.addressLine ?? current.addressLine,
      city: update.city ?? current.city,
      postalCode: update.postalCode ?? current.postalCode,
    };
    await this.writeAll(all);
    return all[idx];
  }

  async updatePassword(userId: number, passwordHash: string): Promise<void> {
    const all = await this.readAll();
    const idx = all.findIndex((u) => u.userId === userId);
    if (idx === -1) throw new Error('USER_NOT_FOUND');
    all[idx] = { ...all[idx], passwordHash };
    await this.writeAll(all);
  }
}
