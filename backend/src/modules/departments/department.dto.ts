import { z } from 'zod';

export const DepartmentPayloadSchema = z.object({
  name: z.string().min(2).max(120),
  branchId: z.string().cuid().optional(),
  isGlobal: z.boolean().default(false),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type DepartmentPayload = z.infer<typeof DepartmentPayloadSchema>;

