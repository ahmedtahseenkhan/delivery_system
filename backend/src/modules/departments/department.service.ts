import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { DepartmentPayload, DepartmentPayloadSchema } from './department.dto';

export class DepartmentService {
  async list(params: { branchId?: string } = {}) {
    return prisma.department.findMany({
      where: params.branchId ? { branchId: params.branchId } : undefined,
      include: { branch: true },
      orderBy: [{ name: 'asc' }],
    });
  }

  async create(payload: DepartmentPayload) {
    const data = DepartmentPayloadSchema.parse(payload);
    return prisma.department.create({
      data: {
        name: data.name,
        branchId: data.branchId,
        isGlobal: data.isGlobal ?? false,
        metadata: (data.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
      include: { branch: true },
    });
  }

  async update(id: string, payload: Partial<DepartmentPayload>) {
    const data = DepartmentPayloadSchema.partial().parse(payload);
    return prisma.department.update({
      where: { id },
      data: {
        ...data,
        metadata: (data.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
      include: { branch: true },
    });
  }

  async remove(id: string) {
    return prisma.department.delete({ where: { id } });
  }
}

export const departmentService = new DepartmentService();

