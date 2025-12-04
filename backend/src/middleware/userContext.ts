import { NextFunction, Request, Response } from 'express';
import { ServiceType } from '@prisma/client';
import { PermissionContext } from '../types/status';

declare module 'express-serve-static-core' {
  interface Request {
    userContext?: PermissionContext;
  }
}

export const userContextMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const serviceTypeHeader = req.header('x-service-type');
  const serviceType = serviceTypeHeader ? (ServiceType as any)[serviceTypeHeader] : undefined;
  req.userContext = {
    userId: req.header('x-user-id') ?? 'system',
    role: req.header('x-user-role') ?? 'system',
    branchId: req.header('x-branch-id') ?? undefined,
    serviceType: serviceType ?? ServiceType.NORMAL,
    tags: req.header('x-user-tags')?.split(',').map((tag) => tag.trim()) ?? [],
  };
  next();
};

