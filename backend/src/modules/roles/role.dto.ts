import { PermissionModule } from '@prisma/client';
import { z } from 'zod';

export const RolePermissionSchema = z.object({
  module: z.nativeEnum(PermissionModule),
  canRead: z.boolean().default(true),
  canWrite: z.boolean().default(false),
  canExecute: z.boolean().default(false),
});

export const RolePayloadSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(255).optional(),
  departmentId: z.string().cuid(),
  permissions: RolePermissionSchema.array().default([]),
});

export type RolePayload = z.infer<typeof RolePayloadSchema>;
export type RolePermissionPayload = z.infer<typeof RolePermissionSchema>;

