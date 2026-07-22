import path from 'node:path';
import type { HostingCharge } from '@/lib/types';
import { ANNUAL_HOSTING_FEE } from '@/lib/payment/constants';
import { logger } from '@/lib/logger';
import type { HostingChargeRepository } from './hostingChargeRepository';

function currentYearPeriod(): { start: string; end: string } {
  const now = new Date();
  const year = now.getFullYear();
  return {
    start: new Date(year, 0, 1).toISOString().slice(0, 10),
    end: new Date(year + 1, 0, 1).toISOString().slice(0, 10),
  };
}

/** Microsoft Access hosting-charge repository (node-adodb, ACE OLEDB). Windows-only. */
export class AccessHostingChargeRepository implements HostingChargeRepository {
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
    await conn.query('SELECT COUNT(*) AS n FROM HostingCharges');
  }

  private mapRow(r: any): HostingCharge {
    return {
      chargeId: r.ChargeId,
      hostId: r.HostId,
      amount: Number(r.Amount),
      currency: 'GBP',
      periodStart: r.PeriodStart,
      periodEnd: r.PeriodEnd,
      status: 'charged',
      createdAt: r.CreatedAt,
    };
  }

  async listByHost(hostId: number): Promise<HostingCharge[]> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM HostingCharges WHERE HostId = ${Number(hostId)}`,
    )) as any[];
    return rows.map((r) => this.mapRow(r));
  }

  async recordAnnualCharge(hostId: number): Promise<HostingCharge> {
    const { start, end } = currentYearPeriod();
    const conn = await this.connection();
    const existing = (await conn.query(
      `SELECT * FROM HostingCharges WHERE HostId = ${Number(hostId)} AND PeriodStart = #${start}#`,
    )) as any[];
    if (existing?.[0]) return this.mapRow(existing[0]);

    const createdAt = new Date().toISOString();
    await conn.execute(
      `INSERT INTO HostingCharges (HostId, Amount, Currency, PeriodStart, PeriodEnd, Status, CreatedAt)
       VALUES (${Number(hostId)}, ${ANNUAL_HOSTING_FEE}, 'GBP', #${start}#, #${end}#, 'charged', #${createdAt}#)`,
    );
    const rows = (await conn.query('SELECT @@IDENTITY AS id')) as Array<{ id: number }>;
    const chargeId = rows?.[0]?.id ?? 0;
    logger.info('hosting_charge.recorded', { chargeId, hostId });
    return {
      chargeId,
      hostId,
      amount: ANNUAL_HOSTING_FEE,
      currency: 'GBP',
      periodStart: start,
      periodEnd: end,
      status: 'charged',
      createdAt,
    };
  }
}
