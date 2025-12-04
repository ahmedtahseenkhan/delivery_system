import { Request, Response } from 'express';
import { z } from 'zod';
// import { statusTransitionEngine } from '../../services/statusTransition.service'; // REMOVED - using new Rule system
import { StatusChangeEvent, createInMemoryDemoEngine } from '../../services/ruleEngine.service';

const EvaluationSchema = z.object({
  orderId: z.string().min(1),
});

const ExecuteSchema = z.object({
  orderId: z.string().min(1),
  transitionId: z.string().min(1),
  notes: z.string().optional(),
  context: z.record(z.string(), z.any()).optional(),
});

const RuleEngineEvaluateSchema = z.object({
  oldStatus: z.string().min(1),
  newStatus: z.string().min(1),
  order: z.record(z.string(), z.any()),
  meta: z.record(z.string(), z.any()).optional(),
  context: z.record(z.string(), z.any()).optional(),
  input: z.record(z.string(), z.any()).optional(),
});

const demoRuleEngine = createInMemoryDemoEngine();

// DEPRECATED: Old permission-based transition system
// Use the new Rule-based system via /api/rules/evaluate/transition instead
export const evaluateOrderTransitions = async (req: Request, res: Response) => {
  res.status(410).json({
    message: 'This endpoint is deprecated. Use /api/rules/evaluate/transition instead.',
    deprecated: true
  });
};

// DEPRECATED: Old permission-based transition system
// Use the new Rule-based system instead
export const executeOrderTransition = async (req: Request, res: Response) => {
  res.status(410).json({
    message: 'This endpoint is deprecated. Use the new Rule-based system instead.',
    deprecated: true
  });
};

export const evaluateRuleEngine = async (req: Request, res: Response) => {
  const payload = RuleEngineEvaluateSchema.parse(req.body);

  const event: StatusChangeEvent = {
    oldStatus: payload.oldStatus,
    newStatus: payload.newStatus,
    order: payload.order,
    meta: payload.meta,
    context: payload.context,
  };

  const results = await demoRuleEngine.handleStatusChange(event, payload.input);
  res.json(results);
};

