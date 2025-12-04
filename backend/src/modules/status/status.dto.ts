import { ServiceType } from '@prisma/client';
import { z } from 'zod';

export const StatusPayloadSchema = z.object({
  code: z.string().min(1).max(32),
  name: z.string().min(2).max(120),
  description: z.string().max(255).optional(),
  sortOrder: z.number().int().nonnegative().default(0),
  serviceTypes: z.nativeEnum(ServiceType).array().nonempty(),
  isActive: z.boolean().default(true),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type StatusPayload = z.infer<typeof StatusPayloadSchema>;

