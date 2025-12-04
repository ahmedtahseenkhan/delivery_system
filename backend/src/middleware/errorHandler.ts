import { NextFunction, Request, Response } from 'express';

export const errorHandler = (err: Error & { details?: string[] }, _req: Request, res: Response, _next: NextFunction) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(400).json({
    message: err.message ?? 'Unexpected error',
    details: err.details,
  });
};

