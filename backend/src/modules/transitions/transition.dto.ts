import { ServiceType } from '@prisma/client';
import { z } from 'zod';

export const TransitionConditionSchema = z.object({
  order: z.record(z.string(), z.any()).optional(),
  user: z.record(z.string(), z.any()).optional(),
  permissions: z.array(z.string()).optional(),
});

export const TransitionPayloadSchema = z.object({
  fromStatusId: z.string().min(1),
  toStatusId: z.string().min(1),
  serviceTypes: z.nativeEnum(ServiceType).array().nonempty(),
  sortOrder: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
  conditions: TransitionConditionSchema.optional(),
  permissionTags: z.array(z.string()).optional(),
  validationMsg: z.string().max(255).optional(),
  autoActions: z.record(z.string(), z.any()).optional(),
});

export type TransitionPayload = z.infer<typeof TransitionPayloadSchema>;

