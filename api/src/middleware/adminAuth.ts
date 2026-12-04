import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

export type UserRole = 'ADMIN' | 'USER';

export interface AdminTokenPayload {
  sub: string;
  email: string;
  fullName: string;
  role: UserRole;
  iat: number;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AdminTokenPayload;
    }
  }
}

export const ADMIN_COOKIE_NAME = 'hl_admin_session';
const TOKEN_TTL_SECONDS = 12 * 60 * 60; // 12 hours
const TOKEN_TTL_MS = TOKEN_TTL_SECONDS * 1000;

/**
 * Hashes a password using scrypt with a unique random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verifies a password against a stored scrypt hash in constant time.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSegment(input: string): string {
  return crypto
    .createHmac('sha256', env.adminTokenSecret)
    .update(input)
    .digest('base64url');
}

export function issueAdminToken(user: {
  id: string;
  email: string;
  fullName: string;
  role?: string;
}): { token: string; expiresAt: string } {
  const now = Date.now();
  const normalizedRole: UserRole = user.role === 'ADMIN' ? 'ADMIN' : 'USER';
  const payload: AdminTokenPayload = {
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
    role: normalizedRole,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signSegment(encodedPayload);
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

export function verifyAuthToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signSegment(encodedPayload);
  if (!constantTimeEquals(providedSig, expectedSig)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as AdminTokenPayload;

    if ((decoded.role !== 'ADMIN' && decoded.role !== 'USER') || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  const payload = verifyAuthToken(token);
  if (!payload || payload.role !== 'ADMIN') {
    return null;
  }
  return payload;
}

export function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (token) return token;
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  return cookies[ADMIN_COOKIE_NAME] || null;
}

function isSecureRequest(req: Request): boolean {
  const forwarded = req.headers['x-forwarded-proto'];
  if (typeof forwarded === 'string' && forwarded.split(',')[0].trim() === 'https') {
    return true;
  }
  return req.secure || process.env.NODE_ENV === 'production';
}

export function setAdminSessionCookie(req: Request, res: Response, token: string): void {
  const directives = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${TOKEN_TTL_SECONDS}`,
  ];
  if (isSecureRequest(req)) {
    directives.push('Secure');
  }
  res.setHeader('Set-Cookie', directives.join('; '));
}

export function clearAdminSessionCookie(req: Request, res: Response): void {
  const directives = [
    `${ADMIN_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isSecureRequest(req)) {
    directives.push('Secure');
  }
  res.setHeader('Set-Cookie', directives.join('; '));
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const payload = token ? verifyAuthToken(token) : null;
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized: please sign in first.' });
    return;
  }
  req.authUser = payload;
  next();
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const payload = token ? verifyAuthToken(token) : null;
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized: please sign in.' });
    return;
  }
  if (payload.role !== 'ADMIN') {
    res.status(403).json({ error: 'Forbidden: administrator access required.' });
    return;
  }
  req.authUser = payload;
  next();
}
