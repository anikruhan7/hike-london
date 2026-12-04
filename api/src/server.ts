import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

app.listen(env.port, () => {
  console.log(`Hike London API running at http://localhost:${env.port}/api/v1`);
});
