import 'reflect-metadata';
import { env } from './config/env';
import { createConfiguredNestApp, nestVercelHandler } from './bootstrap';

async function bootstrap() {
  const app = await createConfiguredNestApp();
  await app.listen(env.port);
  console.log(`Hike London NestJS API running at http://localhost:${env.port}/api/v1`);
}

if (!process.env.VERCEL) {
  void bootstrap();
}

export default nestVercelHandler;
