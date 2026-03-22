import { Router, Request, Response, NextFunction } from 'express';
import { videoController } from './controller';
import { optionalAuthMiddleware } from '../../middleware/authMiddleware';

const router = Router();

router.get('/:videoId', optionalAuthMiddleware, (req: Request, res: Response, next: NextFunction) => videoController.getMeta(req, res, next));

export default router;
