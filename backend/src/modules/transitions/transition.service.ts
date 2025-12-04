import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { TransitionPayload, TransitionPayloadSchema } from './transition.dto';

export class TransitionService {
  async list() {
    return prisma.statusTransition.findMany({
      include: {
        fromStatus: true,
        toStatus: true,
      },
      orderBy: [{ sortOrder: 'asc' }],
    });
  }

  async getById(id: string) {
    return prisma.statusTransition.findUnique({
      where: { id },
      include: { fromStatus: true, toStatus: true },
    });
  }

  async create(payload: TransitionPayload) {
    const data = TransitionPayloadSchema.parse(payload);
    return prisma.statusTransition.create({
      data: {
        sortOrder: data.sortOrder,
        isActive: data.isActive,
        serviceTypes: data.serviceTypes,
        permissionTags: data.permissionTags ?? [],
        validationMsg: data.validationMsg ?? null,
        conditions: (data.conditions ?? undefined) as Prisma.JsonValue | undefined,
        autoActions: (data.autoActions ?? undefined) as Prisma.JsonValue | undefined,
        fromStatus: { connect: { id: data.fromStatusId } },
        toStatus: { connect: { id: data.toStatusId } },
      },
    });
  }

  async update(id: string, payload: Partial<TransitionPayload>) {
    const data = TransitionPayloadSchema.partial().parse(payload);
    const updateData: Prisma.StatusTransitionUpdateInput = {};

    if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.serviceTypes) updateData.serviceTypes = data.serviceTypes;
    if (data.permissionTags) updateData.permissionTags = data.permissionTags;
    if (data.validationMsg !== undefined) updateData.validationMsg = data.validationMsg;
    if (data.conditions !== undefined) updateData.conditions = data.conditions as Prisma.JsonValue;
    if (data.autoActions !== undefined) updateData.autoActions = data.autoActions as Prisma.JsonValue;

    if (data.fromStatusId) {
      updateData.fromStatus = { connect: { id: data.fromStatusId } };
    }
    if (data.toStatusId) {
      updateData.toStatus = { connect: { id: data.toStatusId } };
    }

    return prisma.statusTransition.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    return prisma.statusTransition.delete({ where: { id } });
  }
}

export const transitionService = new TransitionService();

