import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { archiveStatus, createStatus, getStatus, listStatuses, updateStatus } from './status.controller';

const router = Router();

router.get('/', asyncHandler(listStatuses));
router.get('/:id', asyncHandler(getStatus));
router.post('/', asyncHandler(createStatus));
router.put('/:id', asyncHandler(updateStatus));
router.delete('/:id', asyncHandler(archiveStatus));

export default router;

