import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyAuthToken } from '../common/jwt.util';

@Injectable()
export class UserGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    const bearerToken =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
    const token =
      (typeof request.headers.token === 'string' && request.headers.token.trim()) ||
      bearerToken;

    if (!token) {
      throw new UnauthorizedException({
        success: false,
        message: 'Access denied, token missing',
      });
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch (err: any) {
      throw new UnauthorizedException({
        success: false,
        message: 'Invalid or expired token',
        details: err?.message,
      });
    }

    if (decoded.role !== 'patient' || typeof decoded.id !== 'string' || !decoded.id) {
      throw new ForbiddenException({
        success: false,
        message: 'Access denied, patient role required',
      });
    }

    request.userId = decoded.id;
    if (request.body && typeof request.body === 'object') {
      request.body.userId = decoded.id;
    }
    return true;
  }
}
