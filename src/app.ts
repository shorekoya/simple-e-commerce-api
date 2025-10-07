import express, { Request, Response } from 'express';
import config from 'config';
import 'dotenv/config';
import responseTime from 'response-time';
import connect from './utils/connect';
import logger from './utils/logger';
import routes from './routes';
import { responseTimeHistogram, startMetricsServer } from './utils/metrics';
import swaggerDocs from './utils/swagger';
import deserializeUser from './middleware/deserializeUser';

const port = process.env.PORT || config.get<number>('port');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(deserializeUser);

// Track response times
app.use(
  responseTime((req: Request, res: Response, time: number) => {
    if (req?.route?.path) {
      responseTimeHistogram.observe(
        {
          method: req.method,
          route: req.route.path,
          status_code: res.statusCode,
        },
        time / 1000 // convert ms to seconds
      );
    }
  })
);

// Start server
app.listen(port, async () => {
  logger.info(`App is running on http://localhost:${port}`);

  await connect();
  routes(app);
  startMetricsServer();
  swaggerDocs(app, Number(port));
});
