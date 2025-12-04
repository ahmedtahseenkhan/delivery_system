import { ServiceType } from '@prisma/client';
import { z } from 'zod';

export const OrderPayloadSchema = z.object({
  reference: z.string().min(3).max(64),
  serviceType: z.nativeEnum(ServiceType),
  branchId: z.string().min(1).max(64),
  customerName: z.string().max(120).optional(),
  customerPhone: z.string().max(32).optional(),
  destination: z.string().max(255).optional(),
  codAmount: z.union([z.number(), z.string()]).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type OrderPayload = z.infer<typeof OrderPayloadSchema>;

