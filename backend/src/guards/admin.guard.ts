import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyAuthToken } from '../common/jwt.util';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    const bearerToken =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
    const atoken =
      (typeof request.headers.atoken === 'string' && request.headers.atoken.trim()) ||
      bearerToken;

    if (!atoken) {
      throw new UnauthorizedException({
        success: false,
        message: 'Access denied, token missing',
      });
    }

    let decoded;
    try {
      decoded = verifyAuthToken(atoken);
    } catch (err: any) {
      throw new UnauthorizedException({
        success: false,
        message: 'Invalid or expired token',
        details: err?.message,
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim();
    if (
      decoded.role !== 'admin' ||
      !adminEmail ||
      typeof decoded.sub !== 'string' ||
      decoded.sub !== adminEmail
    ) {
      throw new ForbiddenException({
        success: false,
        message: 'Access denied, admin role required',
      });
    }

    request.adminEmail = decoded.sub;
    return true;
  }
}
