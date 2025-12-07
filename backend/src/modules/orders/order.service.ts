import { Prisma, ServiceType } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { OrderPayload, OrderPayloadSchema } from './order.dto';
import { config } from '../../config/env';

const mapCodAmount = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return undefined;
  const numeric = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(numeric)) return undefined;
  return new Prisma.Decimal(numeric);
};

export class OrderService {
  async list(params: { serviceType?: ServiceType } = {}) {
    const { serviceType } = params;
    return prisma.order.findMany({
      where: serviceType ? { serviceType } : {},
      include: { status: true },
      orderBy: [{ createdAt: 'desc' }],
      take: 200,
    });
  }

  async getById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        status: true,
        transitionLogs: {
          orderBy: { createdAt: 'desc' },
          include: {
            fromStatus: true,
            toStatus: true,
          },
        },
      },
    });
  }

  async findByBarcode(barcode: string) {
    return prisma.order.findUnique({
      where: { reference: barcode },
      include: { status: true },
    });
  }

  private async resolveInitialStatus(serviceType: ServiceType) {
    const status = await prisma.status.findFirst({
      where: {
        code: config.initialStatusCode,
        isActive: true,
        serviceTypes: { has: serviceType },
      },
      orderBy: [{ sortOrder: 'asc' }],
    });
    if (!status) {
      throw new Error(`Initial status ${config.initialStatusCode} not configured for service type ${serviceType}`);
    }
    return status;
  }

  async create(payload: OrderPayload) {
    const data = OrderPayloadSchema.parse(payload);
    const initialStatus = await this.resolveInitialStatus(data.serviceType);
    const codAmount = mapCodAmount(data.codAmount);

    return prisma.order.create({
      data: {
        reference: data.reference,
        serviceType: data.serviceType,
        branchId: data.branchId,
        statusId: initialStatus.id,
        customerName: data.customerName ?? null,
        customerPhone: data.customerPhone ?? null,
        destination: data.destination ?? null,
        codAmount,
        metadata: (data.metadata ?? undefined) as Prisma.JsonValue | undefined,
      },
      include: { status: true },
    });
  }
}

export const orderService = new OrderService();

