import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres@localhost:5432/hike_london_db?schema=public',
  adminInviteCode: process.env.ADMIN_INVITE_CODE || 'HIKE-ADMIN-2026',
  adminDefaultEmail: process.env.ADMIN_DEFAULT_EMAIL || 'admin@hikelondon.co.uk',
  adminDefaultPassword: process.env.ADMIN_DEFAULT_PASSWORD || 'HikeLondon@2026',
  adminTokenSecret:
    process.env.ADMIN_TOKEN_SECRET ||
    'hl_9f3c7e21a8d44b629c5e0f17b2d4a8e6c1f9b3a7d5e2c4f8a1b6d9e3c7f2a4b8',
  nodeEnv: process.env.NODE_ENV || 'development',
};
