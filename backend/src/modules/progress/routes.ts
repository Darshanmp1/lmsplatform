import { Router, Request, Response, NextFunction } from 'express';
import { progressController } from './controller';
import { authMiddleware } from '../../middleware/authMiddleware';

const router = Router();

router.use(authMiddleware);

router.get('/subjects/:subjectId', (req: Request, res: Response, next: NextFunction) => progressController.getSubjectProgress(req, res, next));
router.get('/videos/:videoId', (req: Request, res: Response, next: NextFunction) => progressController.getVideoProgress(req, res, next));
router.post('/videos/:videoId', (req: Request, res: Response, next: NextFunction) => progressController.updateVideoProgress(req, res, next));

export default router;
