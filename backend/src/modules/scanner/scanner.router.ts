import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { scanOrder, scannerTransition } from './scanner.controller';

const router = Router();

router.post('/scan', asyncHandler(scanOrder));
router.post('/transition', asyncHandler(scannerTransition));

export default router;

