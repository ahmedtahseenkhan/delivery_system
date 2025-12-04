import { Prisma, ServiceType } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { StatusPayload, StatusPayloadSchema } from './status.dto';

export class StatusService {
  async list(params: { serviceType?: ServiceType } = {}) {
    const { serviceType } = params;
    return prisma.status.findMany({
      where: serviceType ? { serviceTypes: { has: serviceType } } : {},
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async getById(id: string) {
    return prisma.status.findUnique({ where: { id } });
  }

  async getByCode(code: string) {
    return prisma.status.findUnique({ where: { code } });
  }

  async create(payload: StatusPayload) {
    const data = StatusPayloadSchema.parse(payload);
    return prisma.status.create({
      data: {
        ...data,
        description: data.description ?? null,
        metadata: (data.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
    });
  }

  async update(id: string, payload: Partial<StatusPayload>) {
    const existing = await this.getById(id);
    if (!existing) throw new Error('Status not found');
    const data = StatusPayloadSchema.partial().parse(payload);
    return prisma.status.update({
      where: { id },
      data: {
        ...data,
        description: data.description ?? existing.description ?? null,
        metadata: (data.metadata ?? existing.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
    });
  }

  async archive(id: string) {
    return prisma.status.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getFlowForService(serviceType: ServiceType) {
    // Get all active statuses for this service type
    const statuses = await prisma.status.findMany({
      where: {
        AND: [{ serviceTypes: { has: serviceType } }, { isActive: true }],
      },
      orderBy: [{ sortOrder: 'asc' }],
    });

    // Get all active rules
    const rules = await prisma.rule.findMany({
      where: { isActive: true },
      orderBy: [{ priority: 'asc' }],
    });

    // Build flow by mapping statuses to their possible transitions via rules
    return statuses.map((status) => {
      // Find rules where this status is the fromStatus
      const outgoingRules = rules.filter(
        (rule) => rule.fromStatus === status.code || rule.fromStatus === 'any'
      );

      // Map rules to transition-like objects for backward compatibility
      const outgoingTransitions = outgoingRules.map((rule) => {
        // Find the target status
        const toStatus = statuses.find((s) => s.code === rule.toStatus);

        return {
          id: rule.id,
          fromStatusId: status.id,
          toStatusId: toStatus?.id || '',
          sortOrder: rule.priority,
          isActive: rule.isActive,
          toStatus: toStatus || null,
        };
      }).filter((t) => t.toStatus !== null); // Only include if target status exists

      return {
        ...status,
        outgoingTransitions,
      };
    });
  }
}

export const statusService = new StatusService();

