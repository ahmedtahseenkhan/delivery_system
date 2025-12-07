import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { getDrivers, getBranches, getStatuses, getUsers } from './inputOptions.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

// All input options routes require authentication
router.use(authMiddleware);

router.get('/drivers', asyncHandler(getDrivers));
router.get('/branches', asyncHandler(getBranches));
router.get('/statuses', asyncHandler(getStatuses));
router.get('/users', asyncHandler(getUsers));

export default router;
