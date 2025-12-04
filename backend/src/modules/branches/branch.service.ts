import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { BranchPayload, BranchPayloadSchema } from './branch.dto';

export class BranchService {
  async list(search?: string) {
    return prisma.branch.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { location: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: [{ name: 'asc' }],
    });
  }

  async create(payload: BranchPayload) {
    const data = BranchPayloadSchema.parse(payload);
    return prisma.branch.create({
      data: {
        ...data,
        metadata: (data.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
    });
  }

  async update(id: string, payload: Partial<BranchPayload>) {
    const data = BranchPayloadSchema.partial().parse(payload);
    return prisma.branch.update({
      where: { id },
      data: {
        ...data,
        metadata: (data.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
    });
  }

  async remove(id: string) {
    return prisma.branch.delete({ where: { id } });
  }
}

export const branchService = new BranchService();

