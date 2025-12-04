import { z } from 'zod';

export const BranchPayloadSchema = z.object({
  name: z.string().min(2).max(120),
  location: z.string().max(255).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export type BranchPayload = z.infer<typeof BranchPayloadSchema>;

