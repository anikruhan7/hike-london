import fs from 'node:fs';
import path from 'node:path';
import { Controller, Get, Inject, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private servePublicAsset(res: Response, filename: string, contentType: string) {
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
  }

  @Get('favicon.ico')
  favicon(@Res() res: Response) {
    this.servePublicAsset(res, 'favicon.ico', 'image/x-icon');
  }

  @Get('icon.png')
  iconPng(@Res() res: Response) {
    this.servePublicAsset(res, 'icon.png', 'image/png');
  }

  @Get()
  root(@Req() req: Request, @Res() res: Response) {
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
  <title>Hike London API · NestJS</title>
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
    <p>NestJS + Prisma ORM · Smart Technology, Stronger Business</p>
    <a class="badge" href="/api/v1/health">Status: Online · /api/v1/health</a>
  </div>
</body>
</html>`);
      return;
    }

    res.json({
      status: 'ok',
      service: 'hike-london-api',
      framework: 'nestjs',
      orm: 'prisma',
      health: '/api/v1/health',
    });
  }

  @Get('api/v1/health')
  async health(@Res() res: Response) {
    try {
      const [
        solutionsCount,
        industriesCount,
        productsCount,
        demoCount,
        blogsCount,
        clientsCount,
      ] = await Promise.all([
        this.prisma.solution.count(),
        this.prisma.industry.count(),
        this.prisma.product.count(),
        this.prisma.demoRequest.count(),
        this.prisma.blogPost.count(),
        this.prisma.clientLogo.count(),
      ]);

      res.json({
        status: 'ok',
        service: 'hike-london-api',
        framework: 'nestjs',
        database: 'connected (hike_london_db)',
        security: 'nestjs-guards + prisma-parameterized + zod + hmac-auth + rate-limit',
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
        framework: 'nestjs',
        database: 'disconnected',
      });
    }
  }
}
