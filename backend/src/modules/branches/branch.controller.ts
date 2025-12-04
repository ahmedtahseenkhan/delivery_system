import { Request, Response } from 'express';
import { branchService } from './branch.service';
import { BranchPayloadSchema } from './branch.dto';

export const listBranches = async (req: Request, res: Response) => {
  const branches = await branchService.list(req.query.search as string | undefined);
  res.json(branches);
};

export const createBranch = async (req: Request, res: Response) => {
  const payload = BranchPayloadSchema.parse(req.body);
  const branch = await branchService.create(payload);
  res.status(201).json(branch);
};

export const updateBranch = async (req: Request, res: Response) => {
  const payload = BranchPayloadSchema.partial().parse(req.body);
  const branch = await branchService.update(req.params.id, payload);
  res.json(branch);
};

export const deleteBranch = async (req: Request, res: Response) => {
  await branchService.remove(req.params.id);
  res.status(204).send();
};

