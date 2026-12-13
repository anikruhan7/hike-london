import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../../middleware/errorHandler';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();

    if (exception instanceof ZodError) {
      res.status(HttpStatus.BAD_REQUEST).json({
        error: 'Validation failed',
        details: exception.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        })),
      });
      return;
    }

    if (exception instanceof HttpError) {
      res.status(exception.statusCode).json({
        error: exception.message,
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        res.status(status).json({ error: body });
      } else if (body && typeof body === 'object' && 'error' in body && typeof (body as { error: unknown }).error === 'string') {
        res.status(status).json(body);
      } else if (body && typeof body === 'object' && 'message' in body) {
        const msg = (body as { message: unknown }).message;
        res.status(status).json({
          error: Array.isArray(msg) ? msg.join(', ') : String(msg),
        });
      } else {
        res.status(status).json({ error: exception.message });
      }
      return;
    }

    // Handle Prisma record-not-found cleanly as 404
    if (
      exception &&
      typeof exception === 'object' &&
      'code' in exception &&
      (exception as { code?: string }).code === 'P2025'
    ) {
      res.status(HttpStatus.NOT_FOUND).json({
        error: 'Requested record was not found.',
      });
      return;
    }

    console.error('[NestJS API Error]', exception);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Internal server error',
      message: exception instanceof Error ? exception.message : 'Unexpected failure',
    });
  }
}
