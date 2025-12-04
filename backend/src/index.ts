import { createServer } from 'http';
import { createApp } from './app';
import { config } from './config/env';
import { prisma } from './lib/prisma';

const app = createApp();
const server = createServer(app);

const start = async () => {
  try {
    await prisma.$connect();
    server.listen(config.port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on port ${config.port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

void start();

