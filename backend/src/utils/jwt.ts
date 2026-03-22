import jwt, { JwtPayload } from 'jsonwebtoken';
import { securityConfig } from '../config/security';

export interface TokenPayload {
  userId: number;
  email: string;
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, securityConfig.accessToken.secret, {
    expiresIn: securityConfig.accessToken.expiry,
  } as jwt.SignOptions);
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, securityConfig.refreshToken.secret, {
    expiresIn: securityConfig.refreshToken.expiry,
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, securityConfig.accessToken.secret) as JwtPayload & TokenPayload;
  return { userId: decoded.userId, email: decoded.email };
}

export function verifyRefreshToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, securityConfig.refreshToken.secret) as JwtPayload & TokenPayload;
  return { userId: decoded.userId, email: decoded.email };
}
