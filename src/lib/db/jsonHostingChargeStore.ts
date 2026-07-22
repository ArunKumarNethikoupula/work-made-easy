import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { HostingCharge } from '@/lib/types';
import { ANNUAL_HOSTING_FEE } from '@/lib/payment/constants';
import type { HostingChargeRepository } from './hostingChargeRepository';

function currentYearPeriod(): { start: string; end: string; year: number } {
  const now = new Date();
  const year = now.getFullYear();
  const start = new Date(year, 0, 1).toISOString().slice(0, 10);
  const end = new Date(year + 1, 0, 1).toISOString().slice(0, 10);
  return { start, end, year };
}

/** JSON-file hosting-charge store used when Microsoft Access is not configured. */
export class JsonHostingChargeRepository implements HostingChargeRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(process.cwd(), 'src', 'data', 'hosting-charges.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]', 'utf8');
    }
  }

  private async readAll(): Promise<HostingCharge[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(raw) as HostingCharge[];
    } catch {
      return [];
    }
  }

  async listByHost(hostId: number): Promise<HostingCharge[]> {
    return (await this.readAll()).filter((c) => c.hostId === hostId);
  }

  async recordAnnualCharge(hostId: number): Promise<HostingCharge> {
    await this.init();
    const all = await this.readAll();
    const { start, end } = currentYearPeriod();
    const existing = all.find((c) => c.hostId === hostId && c.periodStart === start);
    if (existing) return existing;

    const chargeId = all.reduce((max, c) => Math.max(max, c.chargeId), 9000) + 1;
    const record: HostingCharge = {
      chargeId,
      hostId,
      amount: ANNUAL_HOSTING_FEE,
      currency: 'GBP',
      periodStart: start,
      periodEnd: end,
      status: 'charged',
      createdAt: new Date().toISOString(),
    };
    all.push(record);
    await fs.writeFile(this.filePath, JSON.stringify(all, null, 2), 'utf8');
    return record;
  }
}
