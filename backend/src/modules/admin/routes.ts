import { Router, Request, Response, NextFunction } from 'express';
import { subjectController } from '../subjects/controller';
import { authMiddleware } from '../../middleware/authMiddleware';

const router = Router();

// In a real app, this would also use an adminCheckMiddleware
router.post('/subjects/:subjectId/generate-thumbnail', authMiddleware, (req: Request, res: Response, next: NextFunction) => subjectController.generateThumbnail(req, res, next));

export default router;
