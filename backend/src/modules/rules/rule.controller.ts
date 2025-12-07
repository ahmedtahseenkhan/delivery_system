import { Request, Response } from 'express';
import { ruleService } from './rule.service';
import {
    CreateRuleSchema,
    UpdateRuleSchema,
    TestRuleSchema,
    EvaluateTransitionSchema,
} from './rule.dto';
import {
    StatusTransitionRuleEngine,
    Rule,
    ConditionGroup,
    Action,
} from '../../services/ruleEngine.service';
import { DefaultFunctionRegistry, DefaultActionExecutor } from '../../services/ruleEngine.service';

// Create a Prisma-backed rule loader
class PrismaRuleLoader {
    async loadRules(params: { fromStatus: string; toStatus: string; tableName?: string; fieldName?: string }): Promise<Rule[]> {
        const dbRules = await ruleService.getRulesForTransition(
            params.fromStatus,
            params.toStatus,
            params.tableName || 'Order',
            params.fieldName || 'status'
        );

        return dbRules.map((dbRule) => ({
            id: dbRule.id,
            name: dbRule.name || undefined,
            fromStatus: dbRule.fromStatus,
            toStatus: dbRule.toStatus,
            conditions: dbRule.conditions as unknown as ConditionGroup | undefined,
            actions: ((dbRule.actions as any)?.actions || []) as Action[],
        }));
    }
}

// Create engine instance with Prisma loader
const createRuleEngine = () => {
    const functionRegistry = new DefaultFunctionRegistry();
    const actionExecutor = new DefaultActionExecutor();

    // Register action handlers
    actionExecutor.register('create_log', async (_action, resolvedParams, ctx) => {
        return {
            type: 'log',
            message: resolvedParams.message,
            meta: {
                orderId: ctx.order.id,
                oldStatus: ctx.oldStatus,
                newStatus: ctx.newStatus,
            },
        };
    });

    actionExecutor.register('update_field', async (_action, resolvedParams, ctx) => {
        const updatedOrder = { ...ctx.order } as Record<string, any>;
        const fields = resolvedParams.fields as Record<string, any> | undefined;
        if (fields) {
            Object.entries(fields).forEach(([key, value]) => {
                updatedOrder[key] = value;
            });
        }
        return {
            type: 'update_field',
            updatedOrder,
        };
    });

    actionExecutor.register('run_function', async (_action, resolvedParams, ctx) => {
        const name = resolvedParams.name as string;
        const rawArgs = (resolvedParams.args as any[]) ?? [];
        const fn = functionRegistry.get(name);
        if (!fn) {
            return {
                type: 'run_function',
                function: name,
                error: 'Function not found',
            };
        }
        const result = await fn(rawArgs, ctx);
        return {
            type: 'run_function',
            function: name,
            result,
        };
    });

    return new StatusTransitionRuleEngine({
        ruleLoader: new PrismaRuleLoader(),
        functionRegistry,
        actionExecutor,
    });
};

const ruleEngine = createRuleEngine();

/**
 * List all rules
 */
export const listRules = async (req: Request, res: Response) => {
    const { fromStatus, toStatus, isActive } = req.query;

    const rules = await ruleService.listRules({
        fromStatus: fromStatus as string | undefined,
        toStatus: toStatus as string | undefined,
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    });

    res.json(rules);
};

/**
 * Get a single rule
 */
export const getRule = async (req: Request, res: Response) => {
    const { id } = req.params;
    const rule = await ruleService.getRule(id);

    if (!rule) {
        return res.status(404).json({ message: 'Rule not found' });
    }

    res.json(rule);
};

/**
 * Create a new rule
 */
export const createRule = async (req: Request, res: Response) => {
    const payload = CreateRuleSchema.parse(req.body);
    const rule = await ruleService.createRule(payload);
    res.status(201).json(rule);
};

/**
 * Update a rule
 */
export const updateRule = async (req: Request, res: Response) => {
    const { id } = req.params;
    const payload = UpdateRuleSchema.parse(req.body);

    try {
        const rule = await ruleService.updateRule(id, payload);
        res.json(rule);
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Rule not found' });
        }
        throw error;
    }
};

/**
 * Delete a rule
 */
export const deleteRule = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        await ruleService.deleteRule(id);
        res.status(204).send();
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Rule not found' });
        }
        throw error;
    }
};

/**
 * Test a rule with sample data
 */
export const testRule = async (req: Request, res: Response) => {
    const { id } = req.params;
    const testData = TestRuleSchema.parse(req.body);

    const rule = await ruleService.getRule(id);
    if (!rule) {
        return res.status(404).json({ message: 'Rule not found' });
    }

    // Evaluate this specific rule
    const result = await ruleEngine.handleStatusChange(
        {
            oldStatus: rule.fromStatus,
            newStatus: rule.toStatus,
            order: testData.order,
            meta: testData.meta,
            context: testData.context,
        },
        testData.input
    );

    res.json(result);
};

/**
 * Evaluate all rules for a transition
 */
export const evaluateTransition = async (req: Request, res: Response) => {
    const payload = EvaluateTransitionSchema.parse(req.body);

    const result = await ruleEngine.handleStatusChange(
        {
            oldStatus: payload.fromStatus,
            newStatus: payload.toStatus,
            order: payload.order,
            meta: payload.meta,
            context: payload.context,
        },
        payload.input
    );

    res.json(result);
};
