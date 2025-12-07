import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { scanOrder, scannerTransition } from './scanner.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

// All scanner routes require authentication
router.use(authMiddleware);

router.post('/scan', asyncHandler(scanOrder));
router.post('/transition', asyncHandler(scannerTransition));

export default router;

