import { PrismaClient, ServiceType } from '@prisma/client';

const prisma = new PrismaClient();

const STATUS_SEED = [
  { code: 'I', name: 'Not Collected', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.RETURN] },
  { code: 'PU', name: 'Picked Up', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS] },
  { code: 'OTW', name: 'On The Way', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.INTERNATIONAL] },
  { code: 'DLV', name: 'Delivered', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.INTERNATIONAL] },
  { code: 'RTN', name: 'Return Initiated', serviceTypes: [ServiceType.RETURN, ServiceType.EXCHANGE] },
  { code: 'CMP', name: 'Completed', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.RETURN] },
];

const TRANSITIONS = [
  { from: 'I', to: 'PU' },
  { from: 'PU', to: 'OTW' },
  { from: 'OTW', to: 'DLV' },
  { from: 'DLV', to: 'CMP' },
  { from: 'CMP', to: 'RTN' },
];

async function main() {
  const statusMap: Record<string, string> = {};

  for (const [index, status] of STATUS_SEED.entries()) {
    const created = await prisma.status.upsert({
      where: { code: status.code },
      update: {},
      create: {
        ...status,
        sortOrder: index + 1,
      },
    });
    statusMap[status.code] = created.id;
  }

  for (const [index, transition] of TRANSITIONS.entries()) {
    await prisma.statusTransition.upsert({
      where: {
        fromStatusId_toStatusId: {
          fromStatusId: statusMap[transition.from],
          toStatusId: statusMap[transition.to],
        },
      },
      update: {},
      create: {
        fromStatusId: statusMap[transition.from],
        toStatusId: statusMap[transition.to],
        sortOrder: index + 1,
        serviceTypes: [ServiceType.NORMAL],
        conditions: {
          order: {
            not: [
              {
                field: 'order.isPaid',
                operator: 'is_true',
                message: 'Paid orders cannot change status',
              },
            ],
          },
        },
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

