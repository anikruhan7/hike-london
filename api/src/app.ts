import cors from 'cors';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { env } from './config/env';
import { prisma } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { createRateLimiter, securityHeaders } from './middleware/security';
import { authRouter } from './modules/auth/auth.routes';
import { solutionsRouter } from './modules/solutions/solutions.routes';
import { industriesRouter } from './modules/industries/industries.routes';
import { pricingRouter } from './modules/pricing/pricing.routes';
import { blogRouter } from './modules/blog/blog.routes';
import { testimonialsRouter } from './modules/testimonials/testimonials.routes';
import { partnersRouter } from './modules/partners/partners.routes';
import { clientsRouter } from './modules/clients/clients.routes';
import { productsRouter } from './modules/products/products.routes';
import { demoRequestsRouter } from './modules/demo-requests/demoRequests.routes';
import { roiRouter } from './modules/roi/roi.routes';
import { siteContentRouter } from './modules/site-content/siteContent.routes';
import { analyticsRouter } from './modules/analytics/analytics.routes';
import { exportsRouter } from './modules/exports/exports.routes';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(securityHeaders);

  const allowedOrigins = env.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: [
        ...allowedOrigins,
        'http://127.0.0.1:3000',
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/,
        /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
      ],
      credentials: true,
    })
  );

  // Strict JSON size cap to mitigate payload exhaustion attacks
  app.use(express.json({ limit: '1mb' }));

  // Global sliding-window rate limiter
  app.use(
    '/api/v1',
    createRateLimiter({
      windowMs: 60 * 1000,
      maxRequests: 180,
    })
  );

  const servePublicAsset = (filename: string, contentType: string) => (_req: express.Request, res: express.Response) => {
    const candidates = [
      path.resolve(process.cwd(), 'public', filename),
      path.resolve(__dirname, '..', 'public', filename),
    ];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.sendFile(filePath);
        return;
      }
    }
    res.status(204).end();
  };

  app.get('/favicon.ico', servePublicAsset('favicon.ico', 'image/x-icon'));
  app.get('/icon.png', servePublicAsset('icon.png', 'image/png'));

  app.get('/', (req, res) => {
    if (req.accepts(['html', 'json']) === 'html') {
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'"
      );
      res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Hike London API</title>
  <link rel="icon" type="image/png" href="/icon.png" />
  <link rel="icon" href="/favicon.ico" />
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#071a33;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif}
    .card{background:#0b2345;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:28px 32px;max-width:420px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}
    img{width:56px;height:56px;border-radius:12px;margin-bottom:12px}
    h1{margin:0 0 8px;font-size:20px}
    p{margin:0 0 16px;color:#94a3b8;font-size:14px}
    .badge{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(0,168,143,.18);color:#34d399;font-size:13px;font-weight:600;text-decoration:none}
  </style>
</head>
<body>
  <div class="card">
    <img src="/icon.png" alt="Hike London" />
    <h1>Hike London API</h1>
    <p>Smart Technology, Stronger Business</p>
    <a class="badge" href="/api/v1/health">Status: Online · /api/v1/health</a>
  </div>
</body>
</html>`);
      return;
    }
    res.json({
      status: 'ok',
      service: 'hike-london-api',
      health: '/api/v1/health',
    });
  });

  app.get('/api/v1/health', async (_req, res) => {
    try {
      const [
        solutionsCount,
        industriesCount,
        productsCount,
        demoCount,
        blogsCount,
        clientsCount,
      ] = await Promise.all([
        prisma.solution.count(),
        prisma.industry.count(),
        prisma.product.count(),
        prisma.demoRequest.count(),
        prisma.blogPost.count(),
        prisma.clientLogo.count(),
      ]);
      res.json({
        status: 'ok',
        service: 'hike-london-api',
        database: 'connected (hike_london_db)',
        security: 'prisma-parameterized + zod + hmac-auth + rate-limit',
        counts: {
          solutions: solutionsCount,
          industries: industriesCount,
          products: productsCount,
          demoRequests: demoCount,
          blogPosts: blogsCount,
          clientLogos: clientsCount,
        },
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(500).json({
        status: 'error',
        database: 'disconnected',
      });
    }
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/solutions', solutionsRouter);
  app.use('/api/v1/industries', industriesRouter);
  app.use('/api/v1/pricing', pricingRouter);
  app.use('/api/v1/blog', blogRouter);
  app.use('/api/v1/testimonials', testimonialsRouter);
  app.use('/api/v1/partners', partnersRouter);
  app.use('/api/v1/clients', clientsRouter);
  app.use('/api/v1/products', productsRouter);
  app.use('/api/v1/demo-requests', demoRequestsRouter);
  app.use('/api/v1/roi', roiRouter);
  app.use('/api/v1/site-content', siteContentRouter);
  app.use('/api/v1/analytics', analyticsRouter);
  app.use('/api/v1/exports', exportsRouter);

  app.use(errorHandler);
  return app;
}

export const app = createApp();
export default app;
