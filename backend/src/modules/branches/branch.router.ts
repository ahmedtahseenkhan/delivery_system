import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { createBranch, deleteBranch, listBranches, updateBranch } from './branch.controller';

const router = Router();

router.get('/', asyncHandler(listBranches));
router.post('/', asyncHandler(createBranch));
router.put('/:id', asyncHandler(updateBranch));
router.delete('/:id', asyncHandler(deleteBranch));

export default router;

