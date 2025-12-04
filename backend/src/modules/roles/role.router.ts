import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { createRole, deleteRole, listRoles, updateRole } from './role.controller';

const router = Router();

router.get('/', asyncHandler(listRoles));
router.post('/', asyncHandler(createRole));
router.put('/:id', asyncHandler(updateRole));
router.delete('/:id', asyncHandler(deleteRole));

export default router;

