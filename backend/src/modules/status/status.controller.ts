import { Request, Response } from 'express';
import { ServiceType } from '@prisma/client';
import { statusService } from './status.service';
import { StatusPayloadSchema } from './status.dto';

export const listStatuses = async (req: Request, res: Response) => {
  const serviceType = req.query.serviceType ? (req.query.serviceType as keyof typeof ServiceType) : undefined;
  const statuses = await statusService.list({
    serviceType: serviceType ? ServiceType[serviceType] : undefined,
  });
  res.json(statuses);
};

export const getStatus = async (req: Request, res: Response) => {
  const status = await statusService.getById(req.params.id);
  if (!status) {
    res.status(404).json({ message: 'Status not found' });
    return;
  }
  res.json(status);
};

export const createStatus = async (req: Request, res: Response) => {
  const payload = StatusPayloadSchema.parse(req.body);
  const status = await statusService.create(payload);
  res.status(201).json(status);
};

export const updateStatus = async (req: Request, res: Response) => {
  const payload = StatusPayloadSchema.partial().parse(req.body);
  const status = await statusService.update(req.params.id, payload);
  res.json(status);
};

export const archiveStatus = async (req: Request, res: Response) => {
  const status = await statusService.archive(req.params.id);
  res.json(status);
};

