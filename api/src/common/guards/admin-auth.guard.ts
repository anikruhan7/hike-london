import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  type AuthenticatedRequest,
  extractBearerToken,
  verifyAuthToken,
} from '../utils/auth.utils';

@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(req);
    const payload = token ? verifyAuthToken(token) : null;
    if (!payload) {
      throw new UnauthorizedException({ error: 'Unauthorized: please sign in.' });
    }
    if (payload.role !== 'ADMIN') {
      throw new ForbiddenException({ error: 'Forbidden: administrator access required.' });
    }
    req.authUser = payload;
    return true;
  }
}
