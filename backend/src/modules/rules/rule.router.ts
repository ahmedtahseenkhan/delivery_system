import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import {
    listRules,
    getRule,
    createRule,
    updateRule,
    deleteRule,
    testRule,
    evaluateTransition,
} from './rule.controller';

const router = Router();

// CRUD operations
router.get('/', asyncHandler(listRules));
router.get('/:id', asyncHandler(getRule));
router.post('/', asyncHandler(createRule));
router.put('/:id', asyncHandler(updateRule));
router.delete('/:id', asyncHandler(deleteRule));

// Testing and evaluation
router.post('/:id/test', asyncHandler(testRule));
router.post('/evaluate/transition', asyncHandler(evaluateTransition));

export default router;
