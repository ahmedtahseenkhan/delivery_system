import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createDepartment,
  deleteDepartment,
  listDepartments,
  updateDepartment,
} from './department.controller';

const router = Router();

router.get('/', asyncHandler(listDepartments));
router.post('/', asyncHandler(createDepartment));
router.put('/:id', asyncHandler(updateDepartment));
router.delete('/:id', asyncHandler(deleteDepartment));

export default router;

