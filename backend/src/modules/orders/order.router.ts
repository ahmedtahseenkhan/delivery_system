import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { createOrder, getOrder, listOrders } from './order.controller';

const router = Router();

router.get('/', asyncHandler(listOrders));
router.get('/:id', asyncHandler(getOrder));
router.post('/', asyncHandler(createOrder));

export default router;

