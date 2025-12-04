import { ServiceType } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { PermissionContext } from '../../types/status';
import { evaluateConditions } from '../../utils/conditionEvaluator';

export interface PermissionCheckInput {
  user: PermissionContext;
  targetStatusId: string;
  orderBranchId?: string | null;
}

export class PermissionService {
  async getMatchingPermissions(user: PermissionContext) {
    return prisma.userPermission.findMany({
      where: {
        OR: [{ role: user.role }, { userId: user.userId }],
        serviceTypes: { has: user.serviceType as ServiceType },
      },
    });
  }

  async canTransition(input: PermissionCheckInput): Promise<{ allowed: boolean; reasons: string[] }> {
    const { user, targetStatusId, orderBranchId } = input;
    const permissions = await this.getMatchingPermissions(user);
    if (!permissions.length) {
      return { allowed: false, reasons: ['No permissions configured for user'] };
    }

    const failures: string[] = [];
    const allowed = permissions.some((perm) => {
      if (perm.allowedStatusIds.length > 0 && !perm.allowedStatusIds.includes(targetStatusId)) {
        failures.push(`Status not allowed by role ${perm.role}`);
        return false;
      }

      if (perm.branchIds.length > 0 && orderBranchId && !perm.branchIds.includes(orderBranchId)) {
        failures.push(`Branch ${orderBranchId} not allowed`);
        return false;
      }

      const conditionFailures = evaluateConditions({
        group: perm.conditions as any,
        user,
      });

      if (conditionFailures.length) {
        failures.push(...conditionFailures);
        return false;
      }

      return true;
    });

    return { allowed, reasons: allowed ? [] : failures };
  }
}

export const permissionService = new PermissionService();

