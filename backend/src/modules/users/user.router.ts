import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { createUser, deleteUser, getUser, listUsers, updateUser } from './user.controller';

const router = Router();

router.get('/', asyncHandler(listUsers));
router.get('/:id', asyncHandler(getUser));
router.post('/', asyncHandler(createUser));
router.put('/:id', asyncHandler(updateUser));
router.delete('/:id', asyncHandler(deleteUser));

export default router;

