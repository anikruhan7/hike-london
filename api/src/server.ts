import app from './app';
import { env } from './config/env';

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`Hike London API running at http://localhost:${env.port}/api/v1`);
  });
}

export default app;
