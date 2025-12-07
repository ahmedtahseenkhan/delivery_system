import { prisma } from '../lib/prisma';
import { AuthUser } from '../middleware/auth.middleware';
import { checkUserHasRole } from '../middleware/permission.middleware';

export interface TransitionRequest {
    orderId: string;
    toStatusCode: string;
    user: AuthUser;
    metadata?: Record<string, any>;
}

export interface TransitionResult {
    success: boolean;
    message?: string;
    order?: any;
    errors?: string[];
}

export class RoleAwareTransitionService {
    /**
     * Execute a status transition with role-based permission checking
     */
    async executeTransition(request: TransitionRequest): Promise<TransitionResult> {
        const { orderId, toStatusCode, user, metadata } = request;

        // Load the order with its current status
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { status: true },
        });

        if (!order) {
            return {
                success: false,
                message: 'Order not found',
                errors: ['Order not found'],
            };
        }

        const fromStatusCode = order.status.code;

        // Load the target status
        const toStatus = await prisma.status.findUnique({
            where: { code: toStatusCode },
        });

        if (!toStatus) {
            return {
                success: false,
                message: 'Target status not found',
                errors: ['Target status not found'],
            };
        }

        // Find applicable rules for this transition
        const rules = await prisma.rule.findMany({
            where: {
                fromStatus: fromStatusCode,
                toStatus: toStatusCode,
                isActive: true,
                tableName: 'Order',
                fieldName: 'status',
            },
            orderBy: { priority: 'asc' },
        });

        if (rules.length === 0) {
            return {
                success: false,
                message: `No transition rule found from ${fromStatusCode} to ${toStatusCode}`,
                errors: [`No transition rule found from ${fromStatusCode} to ${toStatusCode}`],
            };
        }

        // Check if user has permission for any of the rules
        const errors: string[] = [];
        let hasPermission = false;

        for (const rule of rules) {
            // Check role permission
            if (rule.allowedRoleIds.length > 0) {
                if (!checkUserHasRole(user, rule.allowedRoleIds)) {
                    errors.push(
                        `Insufficient permissions: Your roles do not allow transition from ${fromStatusCode} to ${toStatusCode}`,
                    );
                    continue;
                }
            }

            // If we reach here, user has permission for this rule
            hasPermission = true;
            break;
        }

        if (!hasPermission) {
            return {
                success: false,
                message: 'Insufficient permissions for this transition',
                errors,
            };
        }

        // Execute the transition
        try {
            const updatedOrder = await prisma.order.update({
                where: { id: orderId },
                data: { statusId: toStatus.id },
                include: { status: true },
            });

            // Log the transition
            await prisma.transitionLog.create({
                data: {
                    tableName: 'Order',
                    fieldName: 'status',
                    orderId: order.id,
                    entityId: order.id,
                    fromStatusId: order.statusId,
                    toStatusId: toStatus.id,
                    userId: user.id,
                    role: user.roles.map((r) => r.name).join(', '),
                    success: true,
                    message: `Transition from ${fromStatusCode} to ${toStatusCode}`,
                    context: metadata as any,
                },
            });

            return {
                success: true,
                message: `Order status updated to ${toStatusCode}`,
                order: updatedOrder,
            };
        } catch (error: any) {
            // Log failed transition
            await prisma.transitionLog.create({
                data: {
                    tableName: 'Order',
                    fieldName: 'status',
                    orderId: order.id,
                    entityId: order.id,
                    fromStatusId: order.statusId,
                    toStatusId: toStatus.id,
                    userId: user.id,
                    role: user.roles.map((r) => r.name).join(', '),
                    success: false,
                    message: `Failed to transition from ${fromStatusCode} to ${toStatusCode}`,
                    context: { error: error.message, metadata } as any,
                },
            });

            return {
                success: false,
                message: 'Failed to update order status',
                errors: [error.message],
            };
        }
    }

    /**
   * Get available transitions for an order based on user roles
   */
    async getAvailableTransitions(orderId: string, user: AuthUser): Promise<Array<{ code: string; name: string; inputFields?: any[] }>> {
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { status: true },
        });

        if (!order) {
            return [];
        }

        const fromStatusCode = order.status.code;

        // Find all rules from current status
        const rules = await prisma.rule.findMany({
            where: {
                fromStatus: fromStatusCode,
                isActive: true,
                tableName: 'Order',
                fieldName: 'status',
            },
            select: {
                toStatus: true,
                allowedRoleIds: true,
                inputFields: true,
            },
        });

        // Group by toStatus and collect input fields
        const transitionMap = new Map<string, any[]>();

        for (const rule of rules) {
            // If no role restrictions, or user has required role
            if (rule.allowedRoleIds.length === 0 || checkUserHasRole(user, rule.allowedRoleIds)) {
                const existing = transitionMap.get(rule.toStatus) || [];
                const inputFields = rule.inputFields as any[];

                // Merge input fields (avoid duplicates by field name)
                if (inputFields && Array.isArray(inputFields)) {
                    for (const field of inputFields) {
                        if (!existing.find((f: any) => f.name === field.name)) {
                            existing.push(field);
                        }
                    }
                }

                transitionMap.set(rule.toStatus, existing);
            }
        }

        // Get status details for allowed transitions
        const allowedToStatusCodes = Array.from(transitionMap.keys());
        const statuses = await prisma.status.findMany({
            where: {
                code: { in: allowedToStatusCodes },
                isActive: true,
            },
            select: {
                code: true,
                name: true,
            },
        });

        return statuses.map((status) => ({
            code: status.code,
            name: status.name,
            inputFields: transitionMap.get(status.code) || [],
        }));
    }
}

export const roleAwareTransitionService = new RoleAwareTransitionService();
