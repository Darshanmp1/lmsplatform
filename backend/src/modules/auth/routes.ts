import { Router, Request, Response, NextFunction } from 'express';
import { authController } from './controller';
import { registerValidator, loginValidator } from './validator';

const router = Router();

router.post('/register', registerValidator, (req: Request, res: Response, next: NextFunction) => authController.register(req, res, next));
router.post('/login', loginValidator, (req: Request, res: Response, next: NextFunction) => authController.login(req, res, next));
router.post('/refresh', (req: Request, res: Response, next: NextFunction) => authController.refresh(req, res, next));
router.post('/logout', (req: Request, res: Response, next: NextFunction) => authController.logout(req, res, next));

export default router;
