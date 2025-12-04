import { Order, Prisma, ServiceType, StatusTransition } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { PermissionContext, TransitionConditions, TransitionEvaluation } from '../types/status';
import { evaluateConditions } from '../utils/conditionEvaluator';
import { permissionService } from '../modules/permissions/permission.service';

const BLOCKED_STATUS_CODES = ['completed', 'return'];
const NEGATIVE_COD_SERVICES: ServiceType[] = [ServiceType.EXCHANGE, ServiceType.REFUND];

export class StatusTransitionEngine {
  private mapOrder(order: Order & { status: { code: string } }) {
    const metadata =
      order.metadata && typeof order.metadata === 'object' ? (order.metadata as Record<string, unknown>) : undefined;
    return {
      id: order.id,
      reference: order.reference,
      serviceType: order.serviceType,
      statusCode: order.status.code,
      isPaid: order.isPaid,
      runsheetId: order.runsheetId,
      isRunsheetConfirmed: order.isRunsheetConfirmed,
      codAmount: order.codAmount ? order.codAmount.toString() : null,
      branchId: order.branchId,
      metadata,
    };
  }

  private getBusinessRuleFailures(order: Order & { status: { code: string } }) {
    const failures: string[] = [];
    if (BLOCKED_STATUS_CODES.includes(order.status.code.toLowerCase())) {
      failures.push('Order is locked because it is completed or return');
    }
    if (order.isPaid) {
      failures.push('Order is paid and cannot be modified');
    }
    if (order.runsheetId && order.isRunsheetConfirmed) {
      failures.push('Order assigned to confirmed runsheet');
    }
    if (NEGATIVE_COD_SERVICES.includes(order.serviceType)) {
      const cod = Number(order.codAmount ?? 0);
      if (cod >= 0) {
        failures.push('Exchange/Refund orders require negative COD amounts');
      }
    }
    return failures;
  }

  private async evaluateTransition(
    transition: StatusTransition & { toStatus: { id: string; name: string; code: string } },
    order: Order & { status: { code: string } },
    user: PermissionContext,
  ): Promise<TransitionEvaluation> {
    const orderCtx = this.mapOrder(order);
    const failures: string[] = [];

    if (!transition.serviceTypes.includes(order.serviceType)) {
      failures.push('Transition not available for service type');
    }

    const conditions = (transition.conditions ?? {}) as TransitionConditions;
    failures.push(
      ...evaluateConditions({ group: conditions.order, order: orderCtx }),
      ...evaluateConditions({ group: conditions.user, order: orderCtx, user }),
    );

    if (transition.permissionTags?.length && transition.permissionTags.length > 0) {
      const hasAll = transition.permissionTags.every((tag) => user.tags?.includes(tag));
      if (!hasAll) {
        failures.push('Missing permission tags for transition');
      }
    }

    const permissionResult = await permissionService.canTransition({
      user,
      targetStatusId: transition.toStatusId,
      orderBranchId: order.branchId,
    });
    if (!permissionResult.allowed) {
      failures.push(...permissionResult.reasons);
    }

    const businessFailures = this.getBusinessRuleFailures(order);
    failures.push(...businessFailures);

    return {
      transition,
      allowed: failures.length === 0,
      blockingRules: failures,
      nextStatus: transition.toStatus as any,
    };
  }

  async getOrder(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { status: true },
    });
    if (!order) throw new Error('Order not found');
    return order;
  }

  async getOrderByReference(reference: string) {
    const order = await prisma.order.findUnique({
      where: { reference },
      include: { status: true },
    });
    if (!order) throw new Error('Order not found');
    return order;
  }

  async evaluate(orderId: string, user: PermissionContext) {
    const order = await this.getOrder(orderId);
    const transitions = await prisma.statusTransition.findMany({
      where: { fromStatusId: order.statusId, isActive: true },
      include: { toStatus: true },
      orderBy: [{ sortOrder: 'asc' }],
    });

    const results = await Promise.all(transitions.map((transition) => this.evaluateTransition(transition, order, user)));
    return results;
  }

  async transitionOrder(params: {
    orderId: string;
    transitionId: string;
    user: PermissionContext;
    notes?: string;
    context?: Record<string, unknown>;
  }) {
    const { orderId, transitionId, user, notes, context } = params;
    const order = await this.getOrder(orderId);
    const transition = await prisma.statusTransition.findUnique({
      where: { id: transitionId },
      include: { toStatus: true },
    });
    if (!transition) throw new Error('Transition not found');

    const evaluation = await this.evaluateTransition(transition, order, user);
    if (!evaluation.allowed) {
      const error = new Error('Transition blocked');
      (error as any).details = evaluation.blockingRules;
      throw error;
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingMetadata =
        order.metadata && typeof order.metadata === 'object'
          ? (order.metadata as Record<string, unknown>)
          : ({} as Record<string, unknown>);
      const autoActions =
        transition.autoActions && typeof transition.autoActions === 'object'
          ? (transition.autoActions as Record<string, unknown>)
          : ({} as Record<string, unknown>);
      const mergedMetadata = { ...existingMetadata, ...autoActions } as Prisma.JsonValue;

      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          statusId: transition.toStatusId,
          metadata: mergedMetadata,
        },
        include: { status: true },
      });

      const contextPayload = (context ?? {}) as Prisma.JsonValue;

      await tx.transitionLog.create({
        data: {
          orderId: order.id,
          fromStatusId: order.statusId,
          toStatusId: transition.toStatusId,
          userId: user.userId,
          role: user.role,
          success: true,
          message: notes,
          context: contextPayload,
        },
      });

      return updatedOrder;
    });

    return result;
  }
}

export const statusTransitionEngine = new StatusTransitionEngine();

