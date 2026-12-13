import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { z } from 'zod';
import { PrismaService } from '../../prisma/prisma.service';
import {
  type AuthenticatedRequest,
  clearAdminSessionCookie,
  extractBearerToken,
  hashPassword,
  issueAdminToken,
  setAdminSessionCookie,
  verifyAuthToken,
  verifyPassword,
} from '../../common/utils/auth.utils';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { createRateLimitGuard } from '../../common/guards/rate-limit.guard';
import { SafeParamPipe } from '../../common/pipes/safe-param.pipe';
import { sanitizePlainText } from '../../middleware/security';

const AuthRateLimitGuard = createRateLimitGuard({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
});

const ENGLISH_PASSWORD_REGEX = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]+$/;

const passwordField = z
  .string()
  .min(6, 'Password must be between 6 and 20 characters')
  .max(20, 'Password must be between 6 and 20 characters')
  .regex(
    ENGLISH_PASSWORD_REGEX,
    'Password must use English letters, numbers, or standard symbols only'
  )
  .regex(/[A-Z]/, 'Password must include at least one uppercase English letter (A-Z)')
  .regex(/[a-z]/, 'Password must include at least one lowercase English letter (a-z)')
  .regex(/[0-9]/, 'Password must include at least one number (0-9)');

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(20, 'Password must be 20 characters or fewer'),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: passwordField,
  companyName: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
});

const updateCredentialsSchema = z.object({
  currentPassword: z.string().max(20).optional(),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80).optional(),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase().optional(),
  companyName: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
  newPassword: passwordField.optional(),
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

@Controller('api/v1/auth')
export class AuthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Post('register')
  @UseGuards(AuthRateLimitGuard)
  async register(
    @Body() body: unknown,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = registerSchema.parse(body);

    const existing = await this.prisma.adminUser.findUnique({
      where: { email: parsed.email },
    });
    if (existing) {
      throw new ConflictException({ error: 'An account with this email already exists.' });
    }

    const created = await this.prisma.adminUser.create({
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
    return {
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: formatUser(created),
    };
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(AuthRateLimitGuard)
  async login(
    @Body() body: unknown,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = loginSchema.parse(body);

    const user = await this.prisma.adminUser.findUnique({
      where: { email: parsed.email },
    });

    if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
      throw new UnauthorizedException({ error: 'Invalid email or password.' });
    }

    const session = issueAdminToken(user);
    setAdminSessionCookie(req, res, session.token);
    return {
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: formatUser(user),
    };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Req() req: AuthenticatedRequest, @Res({ passthrough: true }) res: Response) {
    clearAdminSessionCookie(req, res);
    return { authenticated: false };
  }

  @Get('me')
  async me(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    const token = extractBearerToken(req);
    const payload = token ? verifyAuthToken(token) : null;
    if (!payload) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const dbUser = await this.prisma.adminUser.findUnique({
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
  }

  @Patch('credentials')
  @UseGuards(AuthGuard, AuthRateLimitGuard)
  async updateCredentials(
    @Body() body: unknown,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = updateCredentialsSchema.parse(body);
    const userId = req.authUser?.sub;
    if (!userId) {
      throw new UnauthorizedException({ error: 'Unauthorized: please sign in again.' });
    }

    const existingUser = await this.prisma.adminUser.findUnique({ where: { id: userId } });
    if (!existingUser) {
      throw new NotFoundException({ error: 'Account not found.' });
    }

    const emailChanging = Boolean(parsed.email && parsed.email !== existingUser.email);
    const passwordChanging = Boolean(parsed.newPassword);

    if (emailChanging || passwordChanging) {
      if (
        !parsed.currentPassword ||
        !verifyPassword(parsed.currentPassword, existingUser.passwordHash)
      ) {
        throw new UnauthorizedException({
          error: 'Current password is required and must be correct to change email or password.',
        });
      }
    }

    if (emailChanging && parsed.email) {
      const emailTaken = await this.prisma.adminUser.findUnique({
        where: { email: parsed.email },
      });
      if (emailTaken && emailTaken.id !== existingUser.id) {
        throw new ConflictException({
          error: 'That email address is already registered to another account.',
        });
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
      throw new BadRequestException({ error: 'No changes detected.' });
    }

    const updated = await this.prisma.adminUser.update({
      where: { id: existingUser.id },
      data: updateData,
    });

    const session = issueAdminToken(updated);
    setAdminSessionCookie(req, res, session.token);
    return {
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: formatUser(updated),
    };
  }

  @Get('users')
  @UseGuards(AdminAuthGuard)
  async listUsers() {
    const users = await this.prisma.adminUser.findMany({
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
    return users.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  @Delete('users/:id')
  @UseGuards(AdminAuthGuard)
  async deleteUser(
    @Param('id', SafeParamPipe) id: string,
    @Req() req: AuthenticatedRequest
  ) {
    if (id === req.authUser?.sub) {
      throw new BadRequestException({
        error: 'You cannot delete your own active administrator account.',
      });
    }
    await this.prisma.adminUser.delete({ where: { id } });
    return { deleted: true, id };
  }
}
