import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  port: number;
  databaseUrl: string;
  initialStatusCode: string;
  serviceCodeMap: Record<number, ServiceCode>;
}

export enum ServiceCode {
  NORMAL = 1,
  EXPRESS = 2,
  RETURN = 3,
  EXCHANGE = 4,
  INTERNATIONAL = 5,
  REFUND = 6,
}

const DEFAULT_SERVICE_MAP: Record<number, ServiceCode> = {
  1: ServiceCode.NORMAL,
  2: ServiceCode.EXPRESS,
  3: ServiceCode.RETURN,
  4: ServiceCode.EXCHANGE,
  5: ServiceCode.INTERNATIONAL,
  6: ServiceCode.REFUND,
};

export const config: AppConfig = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  initialStatusCode: process.env.INITIAL_STATUS_CODE ?? 'I',
  serviceCodeMap: DEFAULT_SERVICE_MAP,
};

if (!config.databaseUrl) {
  // eslint-disable-next-line no-console
  console.warn('[config] DATABASE_URL is missing. Prisma will fail to connect.');
}

