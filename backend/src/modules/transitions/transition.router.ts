import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createTransition,
  deleteTransition,
  getTransition,
  listTransitions,
  updateTransition,
} from './transition.controller';

const router = Router();

router.get('/', asyncHandler(listTransitions));
router.get('/:id', asyncHandler(getTransition));
router.post('/', asyncHandler(createTransition));
router.put('/:id', asyncHandler(updateTransition));
router.delete('/:id', asyncHandler(deleteTransition));

export default router;

