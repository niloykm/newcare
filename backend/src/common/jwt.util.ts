import {
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

export type AuthRole = 'patient' | 'doctor' | 'admin';

export interface AuthTokenPayload extends jwt.JwtPayload {
  id?: string;
  sub?: string;
  role: AuthRole;
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new InternalServerErrorException({
      success: false,
      message: 'Server authentication configuration is missing',
    });
  }
  return secret;
}

export function signAuthToken(
  payload: AuthTokenPayload,
  expiresIn: jwt.SignOptions['expiresIn'],
): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, getJwtSecret());
  if (!decoded || typeof decoded === 'string') {
    throw new UnauthorizedException({
      success: false,
      message: 'Invalid authentication token format',
    });
  }
  return decoded as AuthTokenPayload;
}
