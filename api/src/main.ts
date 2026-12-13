import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { env } from './config/env';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { createRateLimiter, securityHeaders } from './middleware/security';

async function bootstrap() {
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

  await app.listen(env.port);
  console.log(`Hike London NestJS API running on port ${env.port}`);
}

void bootstrap();
