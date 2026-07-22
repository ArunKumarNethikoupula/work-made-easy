import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Order } from '@/lib/types';
import type { NewOrder, OrderRepository } from './orderRepository';

/**
 * JSON-file order store used when Microsoft Access is not configured/available.
 * One order per booking; reads are scoped to a user by the caller.
 */
export class JsonOrderRepository implements OrderRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(process.cwd(), 'src', 'data', 'orders.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]', 'utf8');
    }
  }

  private async readAll(): Promise<Order[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(raw) as Order[];
    } catch {
      return [];
    }
  }

  async createOrder(order: NewOrder): Promise<Order> {
    await this.init();
    const all = await this.readAll();
    if (all.some((o) => o.bookingId === order.bookingId)) {
      throw new Error('ALREADY_PAID');
    }
    const orderId = all.reduce((max, o) => Math.max(max, o.orderId), 5000) + 1;
    const record: Order = {
      orderId,
      currency: 'GBP',
      ...order,
      createdAt: new Date().toISOString(),
    };
    all.push(record);
    await fs.writeFile(this.filePath, JSON.stringify(all, null, 2), 'utf8');
    return record;
  }

  async findByBookingId(bookingId: number): Promise<Order | null> {
    const all = await this.readAll();
    return all.find((o) => o.bookingId === bookingId) ?? null;
  }

  async listByUser(userId: number): Promise<Order[]> {
    const all = await this.readAll();
    return all
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.orderId - a.orderId);
  }

  async listByHost(hostId: number): Promise<Order[]> {
    const all = await this.readAll();
    return all
      .filter((o) => o.hostId === hostId)
      .sort((a, b) => b.orderId - a.orderId);
  }
}
