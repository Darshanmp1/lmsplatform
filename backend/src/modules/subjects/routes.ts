import { Router, Request, Response, NextFunction } from 'express';
import { subjectController } from './controller';
import { optionalAuthMiddleware } from '../../middleware/authMiddleware';

const router = Router();

router.get('/', (req: Request, res: Response, next: NextFunction) => subjectController.list(req, res, next));
router.get('/:subjectId', (req: Request, res: Response, next: NextFunction) => subjectController.getById(req, res, next));
router.get('/:subjectId/tree', optionalAuthMiddleware, (req: Request, res: Response, next: NextFunction) => subjectController.getTree(req, res, next));
router.get('/:subjectId/first-video', optionalAuthMiddleware, (req: Request, res: Response, next: NextFunction) => subjectController.getFirstVideo(req, res, next));

export default router;
