import path from 'node:path';
import type { User } from '@/lib/types';
import { logger } from '@/lib/logger';
import type { NewUser, ProfileUpdate, UserRepository } from './userRepository';

/**
 * Microsoft Access user repository backed by node-adodb (ACE OLEDB). Windows-only.
 * String values are escaped (single-quote doubling) to avoid injection; the DB
 * path comes from an env var. Password hashes are stored, never plain passwords.
 */
export class AccessUserRepository implements UserRepository {
  private readonly connectionString: string;

  constructor(dbPath: string) {
    const absolute = path.isAbsolute(dbPath) ? dbPath : path.join(process.cwd(), dbPath);
    this.connectionString = `Provider=Microsoft.ACE.OLEDB.12.0;Data Source=${absolute};`;
  }

  private async connection() {
    const mod = await import('node-adodb');
    const ADODB = (mod as unknown as { default: { open: (c: string) => any } }).default;
    return ADODB.open(this.connectionString);
  }

  private esc = (v: string) => v.replace(/'/g, "''");

  async init(): Promise<void> {
    const conn = await this.connection();
    await conn.query('SELECT COUNT(*) AS n FROM Users');
  }

  private mapRow(r: any): User {
    return {
      userId: r.UserId,
      role: r.Role === 'host' ? 'host' : 'customer',
      name: r.Name,
      email: r.Email,
      passwordHash: r.PasswordHash,
      phone: r.Phone ?? undefined,
      addressLine: r.AddressLine ?? undefined,
      city: r.City ?? undefined,
      postalCode: r.PostalCode ?? undefined,
      createdAt: r.CreatedAt,
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM Users WHERE LCASE(Email) = '${this.esc(email.toLowerCase())}'`,
    )) as any[];
    return rows?.[0] ? this.mapRow(rows[0]) : null;
  }

  async findById(userId: number): Promise<User | null> {
    const conn = await this.connection();
    const id = Number(userId);
    const rows = (await conn.query(`SELECT * FROM Users WHERE UserId = ${id}`)) as any[];
    return rows?.[0] ? this.mapRow(rows[0]) : null;
  }

  async createUser(user: NewUser): Promise<User> {
    if (await this.findByEmail(user.email)) throw new Error('EMAIL_TAKEN');
    const conn = await this.connection();
    const createdAt = new Date().toISOString();
    await conn.execute(
      `INSERT INTO Users (Role, Name, Email, PasswordHash, Phone, AddressLine, City, PostalCode, CreatedAt)
       VALUES ('${this.esc(user.role)}', '${this.esc(user.name)}', '${this.esc(user.email)}', '${this.esc(user.passwordHash)}',
       '${this.esc(user.phone ?? '')}', '${this.esc(user.addressLine ?? '')}', '${this.esc(user.city ?? '')}',
       '${this.esc(user.postalCode ?? '')}', #${createdAt}#)`,
    );
    const rows = (await conn.query('SELECT @@IDENTITY AS id')) as Array<{ id: number }>;
    const userId = rows?.[0]?.id ?? 0;
    logger.info('user.persisted', { store: 'access', userId });
    return { userId, ...user, createdAt };
  }

  async updateProfile(userId: number, update: ProfileUpdate): Promise<User> {
    const current = await this.findById(userId);
    if (!current) throw new Error('USER_NOT_FOUND');
    const merged = {
      name: update.name ?? current.name,
      phone: update.phone ?? current.phone ?? '',
      addressLine: update.addressLine ?? current.addressLine ?? '',
      city: update.city ?? current.city ?? '',
      postalCode: update.postalCode ?? current.postalCode ?? '',
    };
    const conn = await this.connection();
    await conn.execute(
      `UPDATE Users SET Name='${this.esc(merged.name)}', Phone='${this.esc(merged.phone)}',
       AddressLine='${this.esc(merged.addressLine)}', City='${this.esc(merged.city)}',
       PostalCode='${this.esc(merged.postalCode)}' WHERE UserId = ${Number(userId)}`,
    );
    return (await this.findById(userId)) as User;
  }

  async updatePassword(userId: number, passwordHash: string): Promise<void> {
    const conn = await this.connection();
    await conn.execute(
      `UPDATE Users SET PasswordHash='${this.esc(passwordHash)}' WHERE UserId = ${Number(userId)}`,
    );
  }
}
