import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { evaluateOrderTransitions, executeOrderTransition, evaluateRuleEngine } from './engine.controller';

const router = Router();

router.post('/evaluate', asyncHandler(evaluateOrderTransitions));
router.post('/execute', asyncHandler(executeOrderTransition));
router.post('/rules/evaluate', asyncHandler(evaluateRuleEngine));

export default router;

