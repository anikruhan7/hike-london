import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  type Type,
} from '@nestjs/common';
import type { Request } from 'express';

export function createRateLimitGuard(options: {
  windowMs: number;
  maxRequests: number;
  message?: string;
}): Type<CanActivate> {
  const hits = new Map<string, number[]>();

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

  @Injectable()
  class SlidingWindowRateLimitGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      const req = context.switchToHttp().getRequest<Request>();
      const ip =
        (req.headers['cf-connecting-ip'] as string) ||
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.socket?.remoteAddress ||
        'unknown';

      const now = Date.now();
      const cutoff = now - options.windowMs;
      const recent = (hits.get(ip) || []).filter((t) => t > cutoff);

      if (recent.length >= options.maxRequests) {
        throw new HttpException(
          { error: options.message || 'Too many requests. Please wait and try again.' },
          HttpStatus.TOO_MANY_REQUESTS
        );
      }

      recent.push(now);
      hits.set(ip, recent);
      return true;
    }
  }

  return SlidingWindowRateLimitGuard;
}
