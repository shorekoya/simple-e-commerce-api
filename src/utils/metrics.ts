import express from 'express';
import client from 'prom-client';
import logger from './logger';

const app = express();

export const responseTimeHistogram = new client.Histogram({
  name: 'http_response_time_seconds',
  help: 'Histogram of HTTP response times in seconds',
  labelNames: ['method', 'route', 'status_code'],
});

export const databaseResponseTimeHistogram = new client.Histogram({
  name: 'db_response_time_seconds',
  help: 'Histogram of Database response times in seconds',
  labelNames: ['operation', 'success'],
});

export function startMetricsServer() {
  const collectDefaultMetrics = client.collectDefaultMetrics;
  collectDefaultMetrics();

  app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    return res.send(await client.register.metrics());
  });

  app.listen(9100, () => {
    logger.info('Metrics server listening on port 9100');
  });
}
