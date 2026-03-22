import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { authService } from './service';
import { securityConfig } from '../../config/security';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ error: 'Validation failed', details: errors.array() });
        return;
      }

      const { email, password, name } = req.body;
      const result = await authService.register(email, password, name);

      res.cookie(
        securityConfig.refreshToken.cookieName,
        result.refreshToken,
        securityConfig.refreshToken.cookieOptions
      );

      res.status(201).json({
        user: result.user,
        accessToken: result.accessToken,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ error: 'Validation failed', details: errors.array() });
        return;
      }

      const { email, password } = req.body;
      const result = await authService.login(email, password);

      res.cookie(
        securityConfig.refreshToken.cookieName,
        result.refreshToken,
        securityConfig.refreshToken.cookieOptions
      );

      res.status(200).json({
        user: result.user,
        accessToken: result.accessToken,
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.[securityConfig.refreshToken.cookieName];

      if (!refreshToken) {
        res.status(401).json({ error: 'Refresh token required' });
        return;
      }

      const result = await authService.refresh(refreshToken);

      res.cookie(
        securityConfig.refreshToken.cookieName,
        result.refreshToken,
        securityConfig.refreshToken.cookieOptions
      );

      res.status(200).json({
        user: result.user,
        accessToken: result.accessToken,
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.[securityConfig.refreshToken.cookieName];

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      res.clearCookie(securityConfig.refreshToken.cookieName, {
        ...securityConfig.refreshToken.cookieOptions,
      });

      res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
