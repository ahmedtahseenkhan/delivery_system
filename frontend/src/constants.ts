import { ServiceType } from './types';

export const SERVICE_TYPES: ServiceType[] = ['NORMAL', 'EXPRESS', 'RETURN', 'EXCHANGE', 'INTERNATIONAL', 'REFUND'];

export const SERVICE_LABELS: Record<ServiceType, string> = {
  NORMAL: 'Delivery',
  EXPRESS: 'Express',
  RETURN: 'Return',
  EXCHANGE: 'Exchange',
  INTERNATIONAL: 'International',
  REFUND: 'Refund',
};

