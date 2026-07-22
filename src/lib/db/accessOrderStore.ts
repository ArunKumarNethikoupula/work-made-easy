import path from 'node:path';
import type { Order } from '@/lib/types';
import { logger } from '@/lib/logger';
import type { NewOrder, OrderRepository } from './orderRepository';

/**
 * Microsoft Access order repository backed by node-adodb (ACE OLEDB). Windows-only.
 * Only a masked card last-4 is stored — full PAN/CVV are never persisted.
 */
export class AccessOrderRepository implements OrderRepository {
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
    await conn.query('SELECT COUNT(*) AS n FROM Orders');
  }

  private mapRow(r: any): Order {
    return {
      orderId: r.OrderId,
      userId: r.UserId,
      bookingId: r.BookingId,
      hostId: r.HostId ?? undefined,
      hostServiceId: r.HostServiceId ?? undefined,
      paymentMethod: r.PaymentMethod,
      currency: 'GBP',
      totalAmount: Number(r.TotalAmount),
      amountPaid: Number(r.AmountPaid),
      balanceDue: Number(r.BalanceDue),
      platformFee: Number(r.PlatformFee ?? 0),
      hostPayout: Number(r.HostPayout ?? 0),
      paymentStatus: r.PaymentStatus,
      cardLast4: r.CardLast4 ?? undefined,
      createdAt: r.CreatedAt,
    };
  }

  async createOrder(order: NewOrder): Promise<Order> {
    if (await this.findByBookingId(order.bookingId)) throw new Error('ALREADY_PAID');
    const conn = await this.connection();
    const createdAt = new Date().toISOString();
    await conn.execute(
      `INSERT INTO Orders (UserId, BookingId, HostId, HostServiceId, PaymentMethod, Currency, TotalAmount, AmountPaid, BalanceDue, PlatformFee, HostPayout, PaymentStatus, CardLast4, CreatedAt)
       VALUES (${Number(order.userId)}, ${Number(order.bookingId)}, ${order.hostId ? Number(order.hostId) : 'NULL'}, ${order.hostServiceId ? Number(order.hostServiceId) : 'NULL'}, '${this.esc(order.paymentMethod)}', 'GBP',
       ${Number(order.totalAmount)}, ${Number(order.amountPaid)}, ${Number(order.balanceDue)}, ${Number(order.platformFee)}, ${Number(order.hostPayout)},
       '${this.esc(order.paymentStatus)}', '${this.esc(order.cardLast4 ?? '')}', #${createdAt}#)`,
    );
    const rows = (await conn.query('SELECT @@IDENTITY AS id')) as Array<{ id: number }>;
    const orderId = rows?.[0]?.id ?? 0;
    logger.info('order.persisted', { store: 'access', orderId, method: order.paymentMethod });
    return { orderId, currency: 'GBP', ...order, createdAt };
  }

  async findByBookingId(bookingId: number): Promise<Order | null> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM Orders WHERE BookingId = ${Number(bookingId)}`,
    )) as any[];
    return rows?.[0] ? this.mapRow(rows[0]) : null;
  }

  async listByUser(userId: number): Promise<Order[]> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM Orders WHERE UserId = ${Number(userId)} ORDER BY OrderId DESC`,
    )) as any[];
    return rows.map((r) => this.mapRow(r));
  }

  async listByHost(hostId: number): Promise<Order[]> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM Orders WHERE HostId = ${Number(hostId)} ORDER BY OrderId DESC`,
    )) as any[];
    return rows.map((r) => this.mapRow(r));
  }
}
