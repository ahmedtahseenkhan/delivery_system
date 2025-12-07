import { Router } from 'express';
import statusRouter from '../modules/status/status.router';
import ruleRouter from '../modules/rules/rule.router';
import engineRouter from '../modules/engine/engine.router';
import scannerRouter from '../modules/scanner/scanner.router';
import orderRouter from '../modules/orders/order.router';
import authRouter from '../modules/auth/auth.router';
import branchRouter from '../modules/branches/branch.router';
import departmentRouter from '../modules/departments/department.router';
import roleRouter from '../modules/roles/role.router';
import userRouter from '../modules/users/user.router';
import inputOptionsRouter from '../modules/input-options/inputOptions.router';
import { asyncHandler } from '../utils/asyncHandler';
import { statusService } from '../modules/status/status.service';
import { ServiceType } from '@prisma/client';

const router = Router();

router.use('/statuses', statusRouter);
router.use('/rules', ruleRouter);
router.use('/engine', engineRouter);
router.use('/scanner', scannerRouter);
router.use('/orders', orderRouter);
router.use('/auth', authRouter);
router.use('/branches', branchRouter);
router.use('/departments', departmentRouter);
router.use('/roles', roleRouter);
router.use('/users', userRouter);
router.use('/input-options', inputOptionsRouter);

router.get(
  '/flow/:serviceType',
  asyncHandler(async (req, res) => {
    const key = req.params.serviceType.toUpperCase() as keyof typeof ServiceType;
    const serviceType = ServiceType[key];
    if (!serviceType) {
      res.status(400).json({ message: 'Invalid service type' });
      return;
    }
    const flow = await statusService.getFlowForService(serviceType);
    res.json(flow);
  }),
);

export default router;

