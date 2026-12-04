import type { NextFunction, Request, Response } from 'express';

/**
 * Sets strong HTTP security headers on every API response.
 */
export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'"
  );
  next();
}

/**
 * In-memory sliding-window rate limiter (strict TypeScript, zero external deps).
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message?: string;
}) {
  const hits = new Map<string, number[]>();

  // Periodic cleanup to prevent memory growth
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - options.windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const valid = timestamps.filter((t) => t > cutoff);
      if (valid.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, valid);
      }
    }
  }, Math.max(options.windowMs, 30_000));
  cleanupTimer.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (req.headers['cf-connecting-ip'] as string) ||
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';

    const now = Date.now();
    const cutoff = now - options.windowMs;
    const recent = (hits.get(ip) || []).filter((t) => t > cutoff);

    if (recent.length >= options.maxRequests) {
      res.status(429).json({
        error: options.message || 'Too many requests. Please wait and try again.',
      });
      return;
    }

    recent.push(now);
    hits.set(ip, recent);
    next();
  };
}

/**
 * Strips null bytes and unsafe HTML script tags from free-text inputs while preserving normal copy.
 */
export function sanitizePlainText(value: string): string {
  return value
    .replace(/\u0000/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .trim();
}

/**
 * Validates that a URL is either a safe relative app path or an http(s) URL (blocks javascript:, data:, file:).
 */
export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Strict route parameter guard: rejects malformed slugs/IDs (defense-in-depth against SQLi/path traversal).
 */
export function validateRouteParam(paramName: string) {
  const SAFE_PARAM_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;
  return (req: Request, res: Response, next: NextFunction) => {
    const raw = req.params[paramName];
    if (typeof raw !== 'string' || !SAFE_PARAM_REGEX.test(raw)) {
      res.status(400).json({ error: `Invalid ${paramName} parameter` });
      return;
    }
    next();
  };
}

/**
 * Safely extracts a single string route parameter (compatible with Express 5 string | string[] param typings).
 */
export function getRouteParam(req: Request, paramName: string): string {
  const raw = req.params[paramName];
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '');
}
