import { env } from './env';

export const securityConfig = {
  bcryptRounds: 12,
  accessToken: {
    secret: env.JWT_ACCESS_SECRET,
    expiry: env.ACCESS_TOKEN_EXPIRY,
  },
  refreshToken: {
    secret: env.JWT_REFRESH_SECRET,
    expiry: env.REFRESH_TOKEN_EXPIRY,
    cookieName: 'refresh_token',
    cookieOptions: {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      domain: env.COOKIE_DOMAIN,
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    },
  },
};
