import 'reflect-metadata';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { env } from './config/env';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { createRateLimiter, securityHeaders } from './middleware/security';

type RequestHandler = (req: IncomingMessage, res: ServerResponse) => void;

let cachedHandler: RequestHandler | null = null;
let initPromise: Promise<RequestHandler> | null = null;

export async function createConfiguredNestApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'warn'],
  });

  app.disable('x-powered-by');
  app.useBodyParser('json', { limit: '1mb' });
  app.use(securityHeaders);
  app.use(
    '/api/v1',
    createRateLimiter({
      windowMs: 60 * 1000,
      maxRequests: 180,
    })
  );

  const allowedOrigins = env.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: [
      ...allowedOrigins,
      'http://127.0.0.1:3000',
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/,
      /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
    ],
    credentials: true,
  });

  app.useGlobalFilters(new AllExceptionsFilter());

  return app;
}

export async function getServerlessHandler(): Promise<RequestHandler> {
  if (cachedHandler) return cachedHandler;
  if (!initPromise) {
    initPromise = (async () => {
      const app = await createConfiguredNestApp();
      await app.init();
      const handler = app.getHttpAdapter().getInstance() as RequestHandler;
      cachedHandler = handler;
      return handler;
    })();
  }
  return initPromise;
}

export async function nestVercelHandler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const handler = await getServerlessHandler();
  handler(req, res);
}
