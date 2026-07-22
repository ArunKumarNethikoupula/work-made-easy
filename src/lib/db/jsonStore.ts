import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Booking } from '@/lib/types';
import type { BookingRepository, NewBooking } from './repository';

/**
 * Lightweight JSON-file booking store used when Microsoft Access (ACE OLEDB) is
 * not configured/available — e.g. local dev on non-Windows or automated tests.
 * Same interface as the Access repository, so the store is swappable.
 */
export class JsonBookingRepository implements BookingRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath =
      filePath ?? path.join(process.cwd(), 'src', 'data', 'bookings.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]', 'utf8');
    }
  }

  private async readAll(): Promise<Booking[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(raw) as Booking[];
    } catch {
      return [];
    }
  }

  async createBooking(booking: NewBooking): Promise<Booking> {
    await this.init();
    const all = await this.readAll();
    const bookingId = all.reduce((max, b) => Math.max(max, b.bookingId), 1000) + 1;
    const record: Booking = {
      ...booking,
      bookingId,
      createdAt: new Date().toISOString(),
    };
    all.push(record);
    await fs.writeFile(this.filePath, JSON.stringify(all, null, 2), 'utf8');
    return record;
  }

  async listBookings(): Promise<Booking[]> {
    return this.readAll();
  }

  async findById(bookingId: number): Promise<Booking | null> {
    const all = await this.readAll();
    return all.find((b) => b.bookingId === bookingId) ?? null;
  }

  async updateStatus(bookingId: number, status: Booking['status']): Promise<void> {
    const all = await this.readAll();
    const idx = all.findIndex((b) => b.bookingId === bookingId);
    if (idx === -1) return;
    all[idx] = { ...all[idx], status };
    await fs.writeFile(this.filePath, JSON.stringify(all, null, 2), 'utf8');
  }
}
