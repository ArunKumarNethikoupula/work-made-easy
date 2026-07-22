import type { HostService } from '@/lib/types';

export interface NewHostService {
  hostId: number;
  serviceId: string;
  price: number;
}

export interface HostServiceUpdate {
  price?: number;
  active?: boolean;
}

/**
 * Persistence boundary for host service offerings. Swappable (Access primary,
 * JSON fallback). A (hostId, serviceId) pair is unique.
 */
export interface HostServiceRepository {
  init(): Promise<void>;
  listByHost(hostId: number): Promise<HostService[]>;
  listByService(serviceId: string): Promise<HostService[]>; // active only
  listAllActive(): Promise<HostService[]>;
  findById(hostServiceId: number): Promise<HostService | null>;
  existsForHostService(hostId: number, serviceId: string): Promise<boolean>;
  create(offering: NewHostService): Promise<HostService>;
  update(hostServiceId: number, update: HostServiceUpdate): Promise<HostService>;
  remove(hostServiceId: number): Promise<void>;
}
