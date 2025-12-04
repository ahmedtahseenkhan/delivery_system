import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import router from './routes';
import { errorHandler } from './middleware/errorHandler';
import { userContextMiddleware } from './middleware/userContext';

export const createApp = () => {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(morgan('dev'));
  app.use(userContextMiddleware);
  app.use('/api', router);
  app.use(errorHandler);
  return app;
};

