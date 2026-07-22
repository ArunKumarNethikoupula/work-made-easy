import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { HostService } from '@/lib/types';
import type {
  HostServiceRepository,
  NewHostService,
  HostServiceUpdate,
} from './hostServiceRepository';

/**
 * JSON-file host-service store used when Microsoft Access is not configured.
 * Enforces unique (hostId, serviceId); removal deactivates the offering.
 */
export class JsonHostServiceRepository implements HostServiceRepository {
  private readonly filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(process.cwd(), 'src', 'data', 'host-services.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, '[]', 'utf8');
    }
  }

  private async readAll(): Promise<HostService[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(raw) as HostService[];
    } catch {
      return [];
    }
  }

  private async writeAll(rows: HostService[]): Promise<void> {
    await fs.writeFile(this.filePath, JSON.stringify(rows, null, 2), 'utf8');
  }

  async listByHost(hostId: number): Promise<HostService[]> {
    return (await this.readAll()).filter((h) => h.hostId === hostId);
  }

  async listByService(serviceId: string): Promise<HostService[]> {
    return (await this.readAll()).filter((h) => h.serviceId === serviceId && h.active);
  }

  async listAllActive(): Promise<HostService[]> {
    return (await this.readAll()).filter((h) => h.active);
  }

  async findById(hostServiceId: number): Promise<HostService | null> {
    return (await this.readAll()).find((h) => h.hostServiceId === hostServiceId) ?? null;
  }

  async existsForHostService(hostId: number, serviceId: string): Promise<boolean> {
    return (await this.readAll()).some((h) => h.hostId === hostId && h.serviceId === serviceId);
  }

  async create(offering: NewHostService): Promise<HostService> {
    await this.init();
    const all = await this.readAll();
    if (all.some((h) => h.hostId === offering.hostId && h.serviceId === offering.serviceId)) {
      throw new Error('DUPLICATE_OFFERING');
    }
    const hostServiceId = all.reduce((max, h) => Math.max(max, h.hostServiceId), 300) + 1;
    const record: HostService = {
      hostServiceId,
      hostId: offering.hostId,
      serviceId: offering.serviceId,
      price: offering.price,
      active: true,
      createdAt: new Date().toISOString(),
    };
    all.push(record);
    await this.writeAll(all);
    return record;
  }

  async update(hostServiceId: number, update: HostServiceUpdate): Promise<HostService> {
    const all = await this.readAll();
    const idx = all.findIndex((h) => h.hostServiceId === hostServiceId);
    if (idx === -1) throw new Error('NOT_FOUND');
    all[idx] = {
      ...all[idx],
      price: update.price ?? all[idx].price,
      active: update.active ?? all[idx].active,
    };
    await this.writeAll(all);
    return all[idx];
  }

  async remove(hostServiceId: number): Promise<void> {
    const all = await this.readAll();
    const idx = all.findIndex((h) => h.hostServiceId === hostServiceId);
    if (idx === -1) return;
    all[idx] = { ...all[idx], active: false };
    await this.writeAll(all);
  }
}
