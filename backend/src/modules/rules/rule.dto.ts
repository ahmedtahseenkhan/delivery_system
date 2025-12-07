import { z } from 'zod';

// Condition and Action schemas (reuse from ruleEngine.service.ts)
export const ConditionSchema = z.object({
    leftOperand: z.string(),
    operator: z.enum(['equals', 'not_equals', 'greater_than', 'less_than', 'contains']),
    rightOperand: z.any().optional(),
});

export const ConditionGroupSchema: z.ZodType<any> = z.lazy(() =>
    z.object({
        op: z.enum(['AND', 'OR']),
        conditions: z.array(z.union([ConditionSchema, ConditionGroupSchema])),
    })
);

export const ActionSchema = z.object({
    type: z.string(),
    params: z.record(z.string(), z.any()),
});

// Rule DTOs
export const CreateRuleSchema = z.object({
    name: z.string().min(1).max(255),
    description: z.string().max(1000).optional(),
    tableName: z.string().min(1).default('Order'),
    fieldName: z.string().min(1).default('status'),
    fromStatus: z.string().min(1),
    toStatus: z.string().min(1),
    priority: z.number().int().nonnegative().default(0),
    isActive: z.boolean().default(true),
    conditions: ConditionGroupSchema.optional(),
    actions: z.array(ActionSchema).min(1),
});

export const UpdateRuleSchema = CreateRuleSchema.partial();

export const TestRuleSchema = z.object({
    order: z.record(z.string(), z.any()),
    meta: z.record(z.string(), z.any()).optional(),
    context: z.record(z.string(), z.any()).optional(),
    input: z.record(z.string(), z.any()).optional(),
});

export const EvaluateTransitionSchema = z.object({
    fromStatus: z.string().min(1),
    toStatus: z.string().min(1),
    order: z.record(z.string(), z.any()),
    meta: z.record(z.string(), z.any()).optional(),
    context: z.record(z.string(), z.any()).optional(),
    input: z.record(z.string(), z.any()).optional(),
});

export type CreateRulePayload = z.infer<typeof CreateRuleSchema>;
export type UpdateRulePayload = z.infer<typeof UpdateRuleSchema>;
export type TestRulePayload = z.infer<typeof TestRuleSchema>;
export type EvaluateTransitionPayload = z.infer<typeof EvaluateTransitionSchema>;
