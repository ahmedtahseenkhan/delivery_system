import { Request, Response } from 'express';
import { z } from 'zod';
// import { statusTransitionEngine } from '../../services/statusTransition.service'; // REMOVED - using new Rule system

const ScanSchema = z.object({
  barcode: z.string().min(1),
});

const TransitionSchema = z.object({
  orderId: z.string().min(1),
  transitionId: z.string().min(1),
  notes: z.string().optional(),
});

// DEPRECATED: Old permission-based scanner system
// Use the new Rule-based system instead
export const scanOrder = async (req: Request, res: Response) => {
  res.status(410).json({
    message: 'This endpoint is deprecated. Scanner functionality will be updated to use the new Rule system.',
    deprecated: true
  });
};

// DEPRECATED: Old permission-based transition system
export const scannerTransition = async (req: Request, res: Response) => {
  res.status(410).json({
    message: 'This endpoint is deprecated. Use the new Rule-based system instead.',
    deprecated: true
  });
};

