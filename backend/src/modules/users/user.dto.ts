import { z } from 'zod';

const baseSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(60).optional(),
  password: z.string().min(8).optional(),
  firstName: z.string().max(120).optional(),
  lastName: z.string().max(120).optional(),
  branchId: z.string().cuid().optional(),
  departmentId: z.string().cuid().optional(),
  isActive: z.boolean().default(true),
  roleIds: z.array(z.string().cuid()).default([]),
});

export const UserCreateSchema = baseSchema.extend({
  password: z.string().min(8),
});

export const UserUpdateSchema = baseSchema.partial();

export type UserCreatePayload = z.infer<typeof UserCreateSchema>;
export type UserUpdatePayload = z.infer<typeof UserUpdateSchema>;

