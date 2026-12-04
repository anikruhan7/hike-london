import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import {
  clearAdminSessionCookie,
  extractBearerToken,
  hashPassword,
  issueAdminToken,
  requireAdminAuth,
  requireAuth,
  setAdminSessionCookie,
  verifyAuthToken,
  verifyPassword,
} from '../../middleware/adminAuth';
import {
  createRateLimiter,
  getRouteParam,
  sanitizePlainText,
  validateRouteParam,
} from '../../middleware/security';

const router = Router();

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
});

const ENGLISH_PASSWORD_REGEX = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]+$/;

const passwordField = z
  .string()
  .min(6, 'Password must be between 6 and 20 characters')
  .max(20, 'Password must be between 6 and 20 characters')
  .regex(ENGLISH_PASSWORD_REGEX, 'Password must use English letters, numbers, or standard symbols only')
  .regex(/[A-Z]/, 'Password must include at least one uppercase English letter (A-Z)')
  .regex(/[a-z]/, 'Password must include at least one lowercase English letter (a-z)')
  .regex(/[0-9]/, 'Password must include at least one number (0-9)');

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required').max(20, 'Password must be 20 characters or fewer'),
});

// Public user self-registration always creates role: 'USER'.
// Administrator accounts are provisioned directly in PostgreSQL.
const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: passwordField,
  companyName: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
});

function formatUser(u: {
  id: string;
  fullName: string;
  email: string;
  role: string;
  companyName: string | null;
  phone: string | null;
}) {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    companyName: u.companyName,
    phone: u.phone,
  };
}

router.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.parse(req.body);

    const existing = await prisma.adminUser.findUnique({
      where: { email: parsed.email },
    });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const created = await prisma.adminUser.create({
      data: {
        fullName: sanitizePlainText(parsed.fullName),
        email: parsed.email,
        passwordHash: hashPassword(parsed.password),
        role: 'USER',
        companyName: parsed.companyName ? sanitizePlainText(parsed.companyName) : null,
        phone: parsed.phone ? sanitizePlainText(parsed.phone) : null,
      },
    });

    const session = issueAdminToken(created);
    setAdminSessionCookie(req, res, session.token);
    res.status(201).json({
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: formatUser(created),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);

    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.email },
    });

    if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const session = issueAdminToken(user);
    setAdminSessionCookie(req, res, session.token);
    res.json({
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  clearAdminSessionCookie(req, res);
  res.json({ authenticated: false });
});

router.get('/me', async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const payload = token ? verifyAuthToken(token) : null;
    if (!payload) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const dbUser = await prisma.adminUser.findUnique({
      where: { id: payload.sub },
    });
    if (!dbUser) {
      clearAdminSessionCookie(req, res);
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: formatUser(dbUser),
      expiresAt: new Date(payload.exp).toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

const updateCredentialsSchema = z.object({
  currentPassword: z.string().max(20).optional(),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80).optional(),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase().optional(),
  companyName: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
  newPassword: passwordField.optional(),
});

router.patch('/credentials', requireAuth, authRateLimiter, async (req, res, next) => {
  try {
    const parsed = updateCredentialsSchema.parse(req.body);
    const userId = req.authUser?.sub;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: please sign in again.' });
      return;
    }

    const existingUser = await prisma.adminUser.findUnique({ where: { id: userId } });
    if (!existingUser) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const emailChanging = Boolean(parsed.email && parsed.email !== existingUser.email);
    const passwordChanging = Boolean(parsed.newPassword);

    // Require current password verification whenever changing login email or password
    if (emailChanging || passwordChanging) {
      if (!parsed.currentPassword || !verifyPassword(parsed.currentPassword, existingUser.passwordHash)) {
        res.status(401).json({ error: 'Current password is required and must be correct to change email or password.' });
        return;
      }
    }

    if (emailChanging && parsed.email) {
      const emailTaken = await prisma.adminUser.findUnique({ where: { email: parsed.email } });
      if (emailTaken && emailTaken.id !== existingUser.id) {
        res.status(409).json({ error: 'That email address is already registered to another account.' });
        return;
      }
    }

    const updateData: {
      fullName?: string;
      email?: string;
      companyName?: string | null;
      phone?: string | null;
      passwordHash?: string;
    } = {};

    if (parsed.fullName !== undefined && parsed.fullName !== existingUser.fullName) {
      updateData.fullName = sanitizePlainText(parsed.fullName);
    }
    if (emailChanging && parsed.email) {
      updateData.email = parsed.email;
    }
    if (parsed.companyName !== undefined) {
      updateData.companyName = parsed.companyName ? sanitizePlainText(parsed.companyName) : null;
    }
    if (parsed.phone !== undefined) {
      updateData.phone = parsed.phone ? sanitizePlainText(parsed.phone) : null;
    }
    if (parsed.newPassword) {
      updateData.passwordHash = hashPassword(parsed.newPassword);
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ error: 'No changes detected.' });
      return;
    }

    const updated = await prisma.adminUser.update({
      where: { id: existingUser.id },
      data: updateData,
    });

    const session = issueAdminToken(updated);
    setAdminSessionCookie(req, res, session.token);
    res.json({
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: formatUser(updated),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', requireAdminAuth, async (_req, res, next) => {
  try {
    const users = await prisma.adminUser.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        companyName: true,
        phone: true,
        createdAt: true,
      },
    });
    res.json(
      users.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.delete(
  '/users/:id',
  requireAdminAuth,
  validateRouteParam('id'),
  async (req, res, next) => {
    try {
      const id = getRouteParam(req, 'id');
      if (id === req.authUser?.sub) {
        res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
        return;
      }
      await prisma.adminUser.delete({ where: { id } });
      res.json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  }
);

export const authRouter = router;
