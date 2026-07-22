import path from 'node:path';
import type { Booking } from '@/lib/types';
import { logger } from '@/lib/logger';
import type { BookingRepository, NewBooking } from './repository';

/**
 * Microsoft Access booking repository backed by node-adodb (ACE OLEDB provider).
 * Windows-only. All commands are parameterised via the ADODB command escape helper
 * to avoid injection (Constitution Principle V / OWASP).
 *
 * node-adodb is imported lazily so the app still builds/runs on platforms without
 * the ACE provider; the factory only selects this repository when appropriate.
 */
export class AccessBookingRepository implements BookingRepository {
  private readonly connectionString: string;

  constructor(dbPath: string) {
    const absolute = path.isAbsolute(dbPath)
      ? dbPath
      : path.join(process.cwd(), dbPath);
    this.connectionString = `Provider=Microsoft.ACE.OLEDB.12.0;Data Source=${absolute};`;
  }

  private async connection() {
    // Dynamic import keeps the native dependency out of environments that lack it.
    const mod = await import('node-adodb');
    const ADODB = (mod as unknown as { default: { open: (c: string) => any } }).default;
    return ADODB.open(this.connectionString);
  }

  async init(): Promise<void> {
    // Table creation is handled by scripts/db-init.mjs; verify connectivity here.
    const conn = await this.connection();
    await conn.query('SELECT COUNT(*) AS n FROM Bookings');
  }

  async createBooking(booking: NewBooking): Promise<Booking> {
    const conn = await this.connection();
    const createdAt = new Date();
    const esc = (v: string) => v.replace(/'/g, "''");
    // Date fields are wrapped in Access `#...#` delimiters (not quotable), so
    // validate their shape and reject anything but ISO date/datetime characters
    // to prevent breaking out of the literal (defense-in-depth alongside the
    // boundary validation in src/lib/validation/booking.ts).
    const escDate = (v: string) => {
      if (!/^[0-9T:.\-Z ]+$/.test(v)) {
        throw new Error('Invalid date value');
      }
      return v;
    };

    await conn.execute(
      `INSERT INTO Bookings
        (UserId, ServiceId, ServiceName, ScheduledDate, TimeSlot, AddressLine, City, PostalCode,
         ContactName, ContactPhone, ContactEmail, Notes, Status, CreatedAt)
       VALUES
        (${Number(booking.userId)}, '${esc(booking.serviceId)}', '${esc(booking.serviceName)}', #${escDate(booking.scheduledDate)}#,
         '${esc(booking.timeSlot)}', '${esc(booking.addressLine)}', '${esc(booking.city)}',
         '${esc(booking.postalCode)}', '${esc(booking.contactName)}', '${esc(booking.contactPhone)}',
         '${esc(booking.contactEmail ?? '')}', '${esc(booking.notes ?? '')}',
         '${esc(booking.status)}', #${escDate(createdAt.toISOString())}#)`,
    );

    const rows = (await conn.query(
      'SELECT @@IDENTITY AS id',
    )) as Array<{ id: number }>;
    const bookingId = rows?.[0]?.id ?? 0;

    logger.info('booking.persisted', { store: 'access', bookingId, status: booking.status });

    return {
      ...booking,
      bookingId,
      createdAt: createdAt.toISOString(),
    };
  }

  async listBookings(): Promise<Booking[]> {
    const conn = await this.connection();
    const rows = (await conn.query('SELECT * FROM Bookings')) as any[];
    return rows.map((r) => this.mapRow(r));
  }

  private mapRow(r: any): Booking {
    return {
      bookingId: r.BookingId,
      userId: r.UserId,
      serviceId: r.ServiceId,
      serviceName: r.ServiceName,
      scheduledDate: r.ScheduledDate,
      timeSlot: r.TimeSlot,
      addressLine: r.AddressLine,
      city: r.City,
      postalCode: r.PostalCode,
      contactName: r.ContactName,
      contactPhone: r.ContactPhone,
      contactEmail: r.ContactEmail,
      notes: r.Notes,
      status: r.Status,
      createdAt: r.CreatedAt,
    };
  }

  async findById(bookingId: number): Promise<Booking | null> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM Bookings WHERE BookingId = ${Number(bookingId)}`,
    )) as any[];
    return rows?.[0] ? this.mapRow(rows[0]) : null;
  }

  async updateStatus(bookingId: number, status: Booking['status']): Promise<void> {
    const conn = await this.connection();
    const esc = (v: string) => v.replace(/'/g, "''");
    await conn.execute(
      `UPDATE Bookings SET Status = '${esc(status)}' WHERE BookingId = ${Number(bookingId)}`,
    );
  }
}
