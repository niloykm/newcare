import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyAuthToken } from '../common/jwt.util';

@Injectable()
export class DoctorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    const bearerToken =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;
    const token =
      (typeof request.headers.dtoken === 'string' && request.headers.dtoken.trim()) ||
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

    if (decoded.role !== 'doctor' || typeof decoded.id !== 'string' || !decoded.id) {
      throw new ForbiddenException({
        success: false,
        message: 'Access denied, doctor role required',
      });
    }

    request.docId = decoded.id;
    if (request.body && typeof request.body === 'object') {
      request.body.docId = decoded.id;
    }
    return true;
  }
}
