import { prisma } from '../../lib/prisma';
import { CreateRulePayload, UpdateRulePayload } from './rule.dto';
import { Prisma } from '@prisma/client';

export class RuleService {
    /**
     * List all rules with optional filtering
     */
    async listRules(filters?: {
        tableName?: string;
        fieldName?: string;
        fromStatus?: string;
        toStatus?: string;
        isActive?: boolean;
    }) {
        const where: Prisma.RuleWhereInput = {};

        if (filters?.tableName) {
            where.tableName = filters.tableName;
        }
        if (filters?.fieldName) {
            where.fieldName = filters.fieldName;
        }
        if (filters?.fromStatus) {
            where.fromStatus = filters.fromStatus;
        }
        if (filters?.toStatus) {
            where.toStatus = filters.toStatus;
        }
        if (filters?.isActive !== undefined) {
            where.isActive = filters.isActive;
        }

        return prisma.rule.findMany({
            where,
            orderBy: [
                { priority: 'asc' },
                { createdAt: 'desc' },
            ],
        });
    }

    /**
     * Get a single rule by ID
     */
    async getRule(id: string) {
        return prisma.rule.findUnique({
            where: { id },
        });
    }

    /**
     * Create a new rule
     */
    async createRule(payload: CreateRulePayload) {
        return prisma.rule.create({
            data: {
                name: payload.name,
                description: payload.description,
                tableName: payload.tableName ?? 'Order',
                fieldName: payload.fieldName ?? 'status',
                fromStatus: payload.fromStatus,
                toStatus: payload.toStatus,
                priority: payload.priority ?? 0,
                isActive: payload.isActive ?? true,
                conditions: payload.conditions as Prisma.JsonValue,
                actions: { actions: payload.actions } as Prisma.JsonValue,
            },
        });
    }

    /**
     * Update an existing rule
     */
    async updateRule(id: string, payload: UpdateRulePayload) {
        const updateData: Prisma.RuleUpdateInput = {};

        if (payload.name !== undefined) updateData.name = payload.name;
        if (payload.description !== undefined) updateData.description = payload.description;
        if (payload.tableName !== undefined) updateData.tableName = payload.tableName;
        if (payload.fieldName !== undefined) updateData.fieldName = payload.fieldName;
        if (payload.fromStatus !== undefined) updateData.fromStatus = payload.fromStatus;
        if (payload.toStatus !== undefined) updateData.toStatus = payload.toStatus;
        if (payload.priority !== undefined) updateData.priority = payload.priority;
        if (payload.isActive !== undefined) updateData.isActive = payload.isActive;
        if (payload.conditions !== undefined) updateData.conditions = payload.conditions as Prisma.JsonValue;
        if (payload.actions !== undefined) updateData.actions = { actions: payload.actions } as Prisma.JsonValue;

        return prisma.rule.update({
            where: { id },
            data: updateData,
        });
    }

    /**
     * Delete a rule
     */
    async deleteRule(id: string) {
        return prisma.rule.delete({
            where: { id },
        });
    }

    /**
     * Get rules matching a specific transition
     */
    async getRulesForTransition(
        fromStatus: string,
        toStatus: string,
        tableName: string = 'Order',
        fieldName: string = 'status'
    ) {
        return prisma.rule.findMany({
            where: {
                tableName,
                fieldName,
                isActive: true,
                OR: [
                    // Exact match
                    { fromStatus, toStatus },
                    // Wildcard from
                    { fromStatus: 'any', toStatus },
                    // Wildcard to
                    { fromStatus, toStatus: 'any' },
                    // Both wildcards
                    { fromStatus: 'any', toStatus: 'any' },
                ],
            },
            orderBy: [
                { priority: 'asc' },
                { createdAt: 'desc' },
            ],
        });
    }
}

export const ruleService = new RuleService();
