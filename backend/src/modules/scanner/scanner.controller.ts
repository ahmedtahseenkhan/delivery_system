import { Request, Response } from 'express';
import { z } from 'zod';
import { orderService } from '../orders/order.service';
import { roleAwareTransitionService } from '../../services/roleAwareTransition.service';

const ScanSchema = z.object({
  barcode: z.string().min(1),
});

const TransitionSchema = z.object({
  orderId: z.string().min(1),
  toStatusCode: z.string().min(1),
  notes: z.string().optional(),
});

/**
 * Scanner endpoint - Scan barcode and get available transitions for the user
 */
export const scanOrder = async (req: Request, res: Response) => {
  const { barcode } = ScanSchema.parse(req.body);

  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  // Find order by barcode/reference
  const order = await orderService.findByBarcode(barcode);
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Get available transitions based on user roles
  const availableTransitions = await roleAwareTransitionService.getAvailableTransitions(
    order.id,
    req.user,
  );

  res.json({
    order,
    availableTransitions,
  });
};

/**
 * Scanner transition endpoint - Execute a status transition with role checking
 */
export const scannerTransition = async (req: Request, res: Response) => {
  const { orderId, toStatusCode, notes } = TransitionSchema.parse(req.body);

  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  // Execute the transition with role checking
  const result = await roleAwareTransitionService.executeTransition({
    orderId,
    toStatusCode,
    user: req.user,
    metadata: { notes },
  });

  if (!result.success) {
    return res.status(403).json({
      message: result.message,
      errors: result.errors,
    });
  }

  res.json(result.order);
};

