import { Request, Response } from 'express';
import { ServiceType } from '@prisma/client';
import { orderService } from './order.service';
import { OrderPayloadSchema } from './order.dto';

export const listOrders = async (req: Request, res: Response) => {
  const serviceType = req.query.serviceType ? (req.query.serviceType as keyof typeof ServiceType) : undefined;
  const orders = await orderService.list({
    serviceType: serviceType ? ServiceType[serviceType] : undefined,
  });
  res.json(orders);
};

export const getOrder = async (req: Request, res: Response) => {
  const order = await orderService.getById(req.params.id);
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }
  res.json(order);
};

export const createOrder = async (req: Request, res: Response) => {
  const payload = OrderPayloadSchema.parse(req.body);
  const order = await orderService.create(payload);
  res.status(201).json(order);
};

