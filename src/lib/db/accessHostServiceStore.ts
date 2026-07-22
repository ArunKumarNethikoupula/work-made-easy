import path from 'node:path';
import type { HostService } from '@/lib/types';
import { logger } from '@/lib/logger';
import type {
  HostServiceRepository,
  NewHostService,
  HostServiceUpdate,
} from './hostServiceRepository';

/** Microsoft Access host-service repository (node-adodb, ACE OLEDB). Windows-only. */
export class AccessHostServiceRepository implements HostServiceRepository {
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
    await conn.query('SELECT COUNT(*) AS n FROM HostServices');
  }

  private mapRow(r: any): HostService {
    return {
      hostServiceId: r.HostServiceId,
      hostId: r.HostId,
      serviceId: r.ServiceId,
      price: Number(r.Price),
      active: r.Active === true || r.Active === -1 || r.Active === 1,
      createdAt: r.CreatedAt,
    };
  }

  async listByHost(hostId: number): Promise<HostService[]> {
    const conn = await this.connection();
    const rows = (await conn.query(`SELECT * FROM HostServices WHERE HostId = ${Number(hostId)}`)) as any[];
    return rows.map((r) => this.mapRow(r));
  }

  async listByService(serviceId: string): Promise<HostService[]> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM HostServices WHERE ServiceId = '${this.esc(serviceId)}' AND Active = True`,
    )) as any[];
    return rows.map((r) => this.mapRow(r));
  }

  async listAllActive(): Promise<HostService[]> {
    const conn = await this.connection();
    const rows = (await conn.query('SELECT * FROM HostServices WHERE Active = True')) as any[];
    return rows.map((r) => this.mapRow(r));
  }

  async findById(hostServiceId: number): Promise<HostService | null> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT * FROM HostServices WHERE HostServiceId = ${Number(hostServiceId)}`,
    )) as any[];
    return rows?.[0] ? this.mapRow(rows[0]) : null;
  }

  async existsForHostService(hostId: number, serviceId: string): Promise<boolean> {
    const conn = await this.connection();
    const rows = (await conn.query(
      `SELECT COUNT(*) AS n FROM HostServices WHERE HostId = ${Number(hostId)} AND ServiceId = '${this.esc(serviceId)}'`,
    )) as Array<{ n: number }>;
    return (rows?.[0]?.n ?? 0) > 0;
  }

  async create(offering: NewHostService): Promise<HostService> {
    if (await this.existsForHostService(offering.hostId, offering.serviceId)) {
      throw new Error('DUPLICATE_OFFERING');
    }
    const conn = await this.connection();
    const createdAt = new Date().toISOString();
    await conn.execute(
      `INSERT INTO HostServices (HostId, ServiceId, Price, Active, CreatedAt)
       VALUES (${Number(offering.hostId)}, '${this.esc(offering.serviceId)}', ${Number(offering.price)}, True, #${createdAt}#)`,
    );
    const rows = (await conn.query('SELECT @@IDENTITY AS id')) as Array<{ id: number }>;
    const hostServiceId = rows?.[0]?.id ?? 0;
    logger.info('host_service.created', { hostServiceId, hostId: offering.hostId });
    return { hostServiceId, ...offering, active: true, createdAt };
  }

  async update(hostServiceId: number, update: HostServiceUpdate): Promise<HostService> {
    const current = await this.findById(hostServiceId);
    if (!current) throw new Error('NOT_FOUND');
    const price = update.price ?? current.price;
    const active = update.active ?? current.active;
    const conn = await this.connection();
    await conn.execute(
      `UPDATE HostServices SET Price = ${Number(price)}, Active = ${active ? 'True' : 'False'} WHERE HostServiceId = ${Number(hostServiceId)}`,
    );
    return { ...current, price, active };
  }

  async remove(hostServiceId: number): Promise<void> {
    const conn = await this.connection();
    await conn.execute(
      `UPDATE HostServices SET Active = False WHERE HostServiceId = ${Number(hostServiceId)}`,
    );
  }
}
